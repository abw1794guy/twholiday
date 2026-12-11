/**
 * 讀取國定假日 JSON 資料
 *
 * 資料來源：data/holidays.json
 *
 * 主線更新：scripts/fetch_opendata_holidays.py（data.gov.tw 資料集 14718）
 * 前台僅露出今年＋明年且非 predicted 的年度（見 lib/years.ts）。
 * 備援爬蟲：scripts/fetch_holidays.py
 */
import type { HolidayItem, HolidaysData } from '@/src/types/holiday'
import holidaysJson from '@/data/holidays.json'
import { filterPublicYears } from '@/lib/years'

const data = holidaysJson as HolidaysData

export { filterPublicYears } from '@/lib/years'

/**
 * 取得指定年份的國定假日列表
 */
export function getHolidaysByYear(year: string): HolidayItem[] {
  const list = data.years[year]
  return list ?? []
}

/**
 * 取得前台可切換的年份（非 JSON 內全部年份）
 */
export function getAvailableYears(now?: Date): string[] {
  return filterPublicYears(Object.keys(data.years), data.year_meta, now ?? new Date())
}

/**
 * 取得完整 JSON 資料（供 Schema.org 等使用）
 */
export function getHolidaysData(): HolidaysData {
  return data
}

/**
 * 取得單一假日（依 id，跨年需帶年份或 id 含年份）
 */
export function getHolidayById(year: string, id: string): HolidayItem | undefined {
  return getHolidaysByYear(year).find((h) => h.id === id)
}
