import type { GuideEditorial, GuidePageData } from '@/src/types/guide'
import type { HolidayItem } from '@/src/types/holiday'
import editorialJson from '@/data/guides-editorial.json'
import { getAvailableYears, getHolidaysByYear, getHolidaysData } from '@/lib/getHolidays'

const editorials = editorialJson as GuideEditorial[]

export function getAllGuideEditorials(): GuideEditorial[] {
  const years = new Set(getAvailableYears())
  return editorials
    .filter((g) => years.has(g.year))
    .sort((a, b) => {
      const da = a.isYearOverview
        ? `${a.year}-00-00`
        : getHoliday(a)?.dateStart || `${a.year}-12-31`
      const db = b.isYearOverview
        ? `${b.year}-00-00`
        : getHoliday(b)?.dateStart || `${b.year}-12-31`
      return da.localeCompare(db)
    })
}

function getHoliday(g: GuideEditorial): HolidayItem | undefined {
  if (!g.holidayId) return undefined
  return getHolidaysByYear(g.year).find((h) => h.id === g.holidayId)
}

export function getGuideBySlug(slug: string): GuidePageData | undefined {
  const g = editorials.find((e) => e.slug === slug)
  if (!g) return undefined
  if (!getAvailableYears().includes(g.year)) return undefined

  const holiday = getHoliday(g)
  return {
    ...g,
    holidayName: holiday?.name,
    dateStart: holiday?.dateStart,
    dateEnd: holiday?.dateEnd,
    days: holiday?.days,
    bestLeavePlan: holiday?.best_leave_plan,
    makeUpWorkNote: holiday?.makeUpWorkNote,
  }
}

export function getGuideSlugs(): string[] {
  return getAllGuideEditorials().map((g) => g.slug)
}

export function getGuidesByYear(year: string): GuidePageData[] {
  return getAllGuideEditorials()
    .filter((g) => g.year === year)
    .map((g) => getGuideBySlug(g.slug)!)
    .filter(Boolean)
}

export function getGuideForHolidayId(holidayId: string): GuidePageData | undefined {
  const g = editorials.find((e) => e.holidayId === holidayId)
  return g ? getGuideBySlug(g.slug) : undefined
}

/** 今天之後最近的一連假（天數>=3 優先，否則取下一筆有攻略者） */
export function getNextHighlightGuide(now: Date = new Date()): GuidePageData | undefined {
  const today = now.toISOString().slice(0, 10)
  const years = getAvailableYears()
  const candidates: GuidePageData[] = []

  for (const year of years) {
    for (const h of getHolidaysByYear(year)) {
      if (!h.dateStart || h.dateEnd < today) continue
      const guide = getGuideForHolidayId(h.id)
      if (!guide) continue
      candidates.push(guide)
    }
  }

  candidates.sort((a, b) => (a.dateStart || '').localeCompare(b.dateStart || ''))
  const longOnes = candidates.filter((c) => (c.days || 0) >= 3)
  return longOnes[0] || candidates[0]
}

export function getUpcomingGuides(limit = 6, now: Date = new Date()): GuidePageData[] {
  const today = now.toISOString().slice(0, 10)
  return getAllGuideEditorials()
    .map((g) => getGuideBySlug(g.slug)!)
    .filter(Boolean)
    .filter((g) => !g.isYearOverview && g.dateEnd && g.dateEnd >= today)
    .sort((a, b) => (a.dateStart || '').localeCompare(b.dateStart || ''))
    .slice(0, limit)
}

export function getYearRanking(year: string): HolidayItem[] {
  return getHolidaysByYear(year)
    .filter((h) => h.days >= 3 && h.dateStart)
    .sort((a, b) => b.days - a.days || a.dateStart.localeCompare(b.dateStart))
}

export function getRelatedGuides(slug: string, limit = 4): GuidePageData[] {
  const current = getGuideBySlug(slug)
  if (!current) return []
  return getAllGuideEditorials()
    .filter((g) => g.slug !== slug && g.year === current.year && !g.isYearOverview)
    .map((g) => getGuideBySlug(g.slug)!)
    .filter(Boolean)
    .slice(0, limit)
}

export function formatGuideDateRange(start?: string, end?: string): string {
  if (!start) return '—'
  const fmt = (s: string) => {
    const [, m, d] = s.split('-')
    return `${Number(m)}/${Number(d)}`
  }
  if (!end || end === start) return fmt(start)
  return `${fmt(start)}～${fmt(end)}`
}

export function getGuidesDataSourceNote(): string {
  const meta = getHolidaysData().meta
  return `${meta.source}（更新 ${meta.lastUpdated}）`
}
