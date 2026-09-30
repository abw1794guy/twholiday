import type { YearMeta } from '@/src/types/holiday'

/**
 * 前台可切換／產生靜態頁的年份範圍：
 * - 下限：今年 − 1
 * - 上限：最後一個官方／歷史年 + 1（僅多留一年預估）
 * JSON 可保留更遠年度，但不對外露出。
 */
export function filterPublicYears(
  allYears: string[],
  yearMeta: Record<string, YearMeta>,
  now: Date = new Date()
): string[] {
  const sorted = [...allYears]
    .map(Number)
    .filter((n) => !Number.isNaN(n))
    .sort((a, b) => a - b)
  if (!sorted.length) return []

  const currentYear = now.getFullYear()
  const officialOrHistorical = sorted.filter((y) => {
    const status = yearMeta[String(y)]?.status
    return status === 'official' || status === 'historical'
  })
  const lastTrusted = officialOrHistorical.length
    ? Math.max(...officialOrHistorical)
    : currentYear

  const start = currentYear - 1
  const end = Math.max(lastTrusted + 1, currentYear)

  return sorted.filter((y) => y >= start && y <= end).map(String)
}
