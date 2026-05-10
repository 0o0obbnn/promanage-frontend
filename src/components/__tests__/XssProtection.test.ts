import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import SearchResultList from '../SearchResultList.vue'
import { sanitizeHtml } from '@/utils/security'

// Mock DOMPurify as it might not work in jsdom without issues
vi.mock('dompurify', () => ({
  default: {
    sanitize: (html: string) => {
      // Very simple mock sanitizer that removes <script> tags for testing
      return html.replace(/<script\b[^>]*>([\s\S]*?)<\/script>/gim, '')
    }
  }
}))

describe('XSS Protection', () => {
  describe('SearchResultList', () => {
    it('should sanitize search results and keyword highlighting', () => {
      const results = [
        {
          id: 1,
          type: 'document',
          title: 'Safe Title',
          description: 'Safe Description <script>alert("xss")</script>',
          link: '/docs/1',
          creator: 'User'
        }
      ]
      
      const wrapper = mount(SearchResultList, {
        props: {
          results: results as any,
          keyword: 'Safe',
          loading: false
        },
        global: {
          stubs: ['ProjectOutlined', 'FileTextOutlined', 'CheckCircleOutlined', 'ExclamationCircleOutlined', 'a-spin', 'a-empty', 'a-list', 'a-list-item', 'a-list-item-meta', 'a-tag', 'a-avatar']
        }
      })

      // The rendered HTML should NOT contain the script tag
      const html = wrapper.html()
      expect(html).not.toContain('<script>')
      expect(html).not.toContain('alert("xss")')
    })

    it('should handle malicious keywords safely', () => {
       const results = [
        {
          id: 1,
          type: 'document',
          title: 'Hello World',
          description: 'Hello Description',
          link: '/docs/1',
          creator: 'User'
        }
      ]
      
      // Malicious keyword that tries to close the <mark> tag and inject script
      const maliciousKeyword = '</mark><script>alert(1)</script>'
      
      const wrapper = mount(SearchResultList, {
        props: {
          results: results as any,
          keyword: maliciousKeyword,
          loading: false
        },
        global: {
          stubs: ['ProjectOutlined', 'FileTextOutlined', 'CheckCircleOutlined', 'ExclamationCircleOutlined', 'a-spin', 'a-empty', 'a-list', 'a-list-item', 'a-list-item-meta', 'a-tag', 'a-avatar']
        }
      })

      const html = wrapper.html()
      expect(html).not.toContain('<script>')
    })
  })

  describe('Utility: sanitizeHtml', () => {
    it('should remove dangerous tags but keep safe ones', () => {
      // This is a unit test for the utility itself
      // In a real scenario we'd use the actual DOMPurify
      const input = '<b>Safe</b> <script>alert(1)</script> <img src=x onerror=alert(1)>'
      const sanitized = sanitizeHtml(input)
      
      expect(sanitized).toContain('<b>Safe</b>')
      expect(sanitized).not.toContain('<script>')
      // Depending on DOMPurify config, onerror might be removed
      expect(sanitized).not.toContain('onerror')
    })
  })
})
