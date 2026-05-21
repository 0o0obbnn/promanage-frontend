import { describe, it, expect } from 'vitest'
import { computeLineDiff } from '../diff'

describe('computeLineDiff', () => {
  it('should handle identical texts with all unchanged lines', () => {
    const text = 'line 1\nline 2\nline 3'
    const results = computeLineDiff(text, text)

    expect(results).toHaveLength(3)
    results.forEach((row, idx) => {
      expect(row.left.type).toBe('unchanged')
      expect(row.right.type).toBe('unchanged')
      expect(row.left.content).toBe(`line ${idx + 1}`)
      expect(row.right.content).toBe(`line ${idx + 1}`)
      expect(row.left.lineNum).toBe(idx + 1)
      expect(row.right.lineNum).toBe(idx + 1)
    })
  })

  it('should handle additions correctly', () => {
    const oldText = 'line 1\nline 3'
    const newText = 'line 1\nline 2\nline 3'
    const results = computeLineDiff(oldText, newText)

    expect(results).toHaveLength(3)
    
    // Row 0: unchanged
    expect(results[0].left.type).toBe('unchanged')
    expect(results[0].right.type).toBe('unchanged')
    expect(results[0].left.content).toBe('line 1')
    expect(results[0].right.content).toBe('line 1')

    // Row 1: empty on left, added on right
    expect(results[1].left.type).toBe('empty')
    expect(results[1].right.type).toBe('added')
    expect(results[1].right.content).toBe('line 2')
    expect(results[1].right.lineNum).toBe(2)

    // Row 2: unchanged
    expect(results[2].left.type).toBe('unchanged')
    expect(results[2].right.type).toBe('unchanged')
    expect(results[2].left.content).toBe('line 3')
    expect(results[2].right.content).toBe('line 3')
  })

  it('should handle deletions correctly', () => {
    const oldText = 'line 1\nline 2\nline 3'
    const newText = 'line 1\nline 3'
    const results = computeLineDiff(oldText, newText)

    expect(results).toHaveLength(3)

    // Row 0: unchanged
    expect(results[0].left.type).toBe('unchanged')
    expect(results[0].right.type).toBe('unchanged')

    // Row 1: removed on left, empty on right
    expect(results[1].left.type).toBe('removed')
    expect(results[1].left.content).toBe('line 2')
    expect(results[1].left.lineNum).toBe(2)
    expect(results[1].right.type).toBe('empty')

    // Row 2: unchanged
    expect(results[2].left.type).toBe('unchanged')
    expect(results[2].right.type).toBe('unchanged')
  })

  it('should handle completely different texts', () => {
    const oldText = 'hello'
    const newText = 'world'
    const results = computeLineDiff(oldText, newText)

    // Since they don't match, it should delete 'hello' and add 'world'
    expect(results).toHaveLength(2)

    expect(results[0].left.type).toBe('removed')
    expect(results[0].left.content).toBe('hello')
    expect(results[0].right.type).toBe('empty')

    expect(results[1].left.type).toBe('empty')
    expect(results[1].right.type).toBe('added')
    expect(results[1].right.content).toBe('world')
  })

  it('should handle empty inputs gracefully', () => {
    const results = computeLineDiff('', '')
    expect(results).toHaveLength(1)
    expect(results[0].left.type).toBe('unchanged')
    expect(results[0].right.type).toBe('unchanged')
    expect(results[0].left.content).toBe('')
    expect(results[0].right.content).toBe('')
  })
})
