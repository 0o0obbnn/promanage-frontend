/**
 * 行级文本差异对比引擎 (LCS / Myers 算法变体)
 */

export interface DiffLine {
  type: 'added' | 'removed' | 'unchanged' | 'empty'
  lineNum?: number
  content: string
}

export interface AlignedDiffResult {
  left: DiffLine
  right: DiffLine
}

/**
 * 对比两个文本，并输出用于双栏对比（Side-by-Side）的对齐行数组
 * @param oldText 旧版文本
 * @param newText 新版文本
 */
export function computeLineDiff(oldText: string, newText: string): AlignedDiffResult[] {
  const oldLines = oldText.split(/\r?\n/)
  const newLines = newText.split(/\r?\n/)

  const lenA = oldLines.length
  const lenB = newLines.length

  // 初始化 DP 数组，仅需记录长度
  // 使用二维数组记录 LCS 长度
  const dp: number[][] = Array.from({ length: lenA + 1 }, () => new Array<number>(lenB + 1).fill(0))

  for (let i = 1; i <= lenA; i++) {
    const oldLine = oldLines[i - 1] ?? ''
    for (let j = 1; j <= lenB; j++) {
      const newLine = newLines[j - 1] ?? ''
      if (oldLine === newLine) {
        dp[i]![j] = (dp[i - 1]![j - 1] ?? 0) + 1
      } else {
        dp[i]![j] = Math.max(dp[i - 1]![j] ?? 0, dp[i]![j - 1] ?? 0)
      }
    }
  }

  const result: AlignedDiffResult[] = []
  let i = lenA
  let j = lenB

  // 回溯重构路径
  while (i > 0 || j > 0) {
    const oldLine = i > 0 ? (oldLines[i - 1] ?? '') : ''
    const newLine = j > 0 ? (newLines[j - 1] ?? '') : ''

    if (i > 0 && j > 0 && oldLine === newLine) {
      result.push({
        left: { type: 'unchanged', lineNum: i, content: oldLine },
        right: { type: 'unchanged', lineNum: j, content: newLine }
      })
      i--
      j--
    } else {
      const dpLeft = dp[i]?.[j - 1] ?? 0
      const dpUp = dp[i - 1]?.[j] ?? 0
      if (j > 0 && (i === 0 || dpLeft >= dpUp)) {
        result.push({
          left: { type: 'empty', content: '' },
          right: { type: 'added', lineNum: j, content: newLine }
        })
        j--
      } else {
        result.push({
          left: { type: 'removed', lineNum: i, content: oldLine },
          right: { type: 'empty', content: '' }
        })
        i--
      }
    }
  }

  // 因为回溯是反向的，需要逆序返回
  return result.reverse()
}
