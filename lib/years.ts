import type { YearMeta } from '@/src/types/holiday'

/**
 * 前台只公開「今年＋明年」，且僅限官方／歷史資料（來自政府 Open Data）。
 * 預估年份不露出，避免日期錯誤。
 */
export function filterPublicYears(
  allYears: string[],
  yearMeta: Record<string, YearMeta>,
  now: Date = new Date()
): string[] {
  const available = new Set(
    allYears.map(Number).filter((n) => !Number.isNaN(n))
  )
  const currentYear = now.getFullYear()
  const candidates = [currentYear, currentYear + 1]

  return candidates
    .filter((y) => {
      if (!available.has(y)) return false
      const status = yearMeta[String(y)]?.status
      // 無 year_meta 時保守：有資料才顯示，但排除明確 predicted
      if (status === 'predicted') return false
      if (status === 'official' || status === 'historical') return true
      // meta 缺失時仍允許（假設已由 Open Data 寫入）
      return status == null
    })
    .map(String)
}
