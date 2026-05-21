import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import Login from '../Login.vue'

vi.mock('vue-i18n', () => ({
  useI18n: () => ({
    t: (key: string) => key,
    locale: { value: 'zh-CN' }
  })
}))

describe('Login', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('renders form elements', () => {
    const wrapper = mount(Login)
    expect(wrapper.find('input').exists()).toBe(true)
  })
})
