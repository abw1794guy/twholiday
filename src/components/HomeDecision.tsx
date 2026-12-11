import Link from 'next/link'
import {
  formatGuideDateRange,
  getGuideForHolidayId,
  getGuidesByYear,
  getNextHighlightGuide,
  getUpcomingGuides,
  getYearRanking,
} from '@/lib/getGuides'
import { getAvailableYears } from '@/lib/getHolidays'
import { DisclaimerNotice } from './DisclaimerNotice'

export function HomeDecision() {
  const years = getAvailableYears()
  const currentYear = String(new Date().getFullYear())
  const year = years.includes(currentYear) ? currentYear : years[0] ?? currentYear
  const next = getNextHighlightGuide()
  const upcoming = getUpcomingGuides(6)
  const ranking = getYearRanking(year).slice(0, 5)
  const yearGuide = getGuidesByYear(year).find((g) => g.isYearOverview)

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-12">
      <header className="text-center max-w-2xl mx-auto">
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
          台灣連假請假攻略
        </h1>
        <p className="mt-3 text-slate-600 leading-relaxed">
          先看下一個連假怎麼請最划算。放假日期依政府開放資料；請假建議僅供參考。
        </p>
      </header>

      {next && (
        <section className="rounded-2xl border border-rose-200 bg-gradient-to-br from-rose-50 to-amber-50 p-6 sm:p-8 shadow-sm">
          <p className="text-sm font-semibold text-rose-700 mb-2">下一個連假</p>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
            {next.holidayName || next.title}
          </h2>
          <p className="mt-2 text-slate-700 text-lg">
            {formatGuideDateRange(next.dateStart, next.dateEnd)}
            {next.days ? ` · ${next.days} 天` : ''}
          </p>
          {next.bestLeavePlan && (
            <p className="mt-4 text-emerald-900 font-medium bg-white/70 rounded-lg px-4 py-3 border border-emerald-100">
              {next.bestLeavePlan}
            </p>
          )}
          <div className="mt-5 flex flex-wrap gap-3">
            <Link
              href={`/guides/${next.slug}/`}
              className="inline-flex rounded-lg bg-rose-600 px-4 py-2.5 text-white font-semibold hover:bg-rose-700"
            >
              看完整請假攻略
            </Link>
            <Link
              href={`/${next.year}/`}
              className="inline-flex rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-slate-800 font-medium hover:bg-slate-50"
            >
              打開 {next.year} 行事曆
            </Link>
          </div>
        </section>
      )}

      <section>
        <div className="flex flex-wrap items-end justify-between gap-3 mb-4">
          <h2 className="text-xl font-bold text-slate-900">{year} 年長假排行</h2>
          {yearGuide && (
            <Link href={`/guides/${yearGuide.slug}/`} className="text-sm font-medium text-rose-700 hover:underline">
              全年請假總覽 →
            </Link>
          )}
        </div>
        <ol className="space-y-3">
          {ranking.map((h, i) => {
            const g = getGuideForHolidayId(h.id)
            return (
              <li
                key={h.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3"
              >
                <div>
                  <span className="text-slate-400 font-semibold mr-2">{i + 1}.</span>
                  <span className="font-bold text-slate-900">{h.name}</span>
                  <span className="text-slate-500 text-sm ml-2">
                    {formatGuideDateRange(h.dateStart, h.dateEnd)} · {h.days} 天
                  </span>
                </div>
                {g ? (
                  <Link href={`/guides/${g.slug}/`} className="text-sm font-semibold text-rose-700 hover:underline">
                    請假攻略
                  </Link>
                ) : null}
              </li>
            )
          })}
        </ol>
      </section>

      <section>
        <div className="flex flex-wrap items-end justify-between gap-3 mb-4">
          <h2 className="text-xl font-bold text-slate-900">即將到來的連假攻略</h2>
          <Link href="/guides/" className="text-sm font-medium text-rose-700 hover:underline">
            全部攻略 →
          </Link>
        </div>
        <ul className="grid sm:grid-cols-2 gap-4">
          {upcoming.map((g) => (
            <li key={g.slug}>
              <Link
                href={`/guides/${g.slug}/`}
                className="block h-full rounded-xl border border-slate-200 bg-white p-4 hover:border-rose-300 transition"
              >
                <p className="font-bold text-slate-900">{g.holidayName || g.title}</p>
                <p className="text-sm text-slate-500 mt-1">
                  {formatGuideDateRange(g.dateStart, g.dateEnd)}
                  {g.days ? ` · ${g.days} 天` : ''}
                </p>
                {g.bestLeavePlan && (
                  <p className="text-sm text-emerald-800 mt-2 line-clamp-2">{g.bestLeavePlan}</p>
                )}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-bold text-slate-900">需要查完整月曆？</h2>
          <p className="text-sm text-slate-600 mt-1">年份行事曆含國定假日標記與各月詳情。</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {years.map((y) => (
            <Link
              key={y}
              href={`/${y}/`}
              className="rounded-lg bg-slate-900 text-white px-4 py-2 text-sm font-semibold hover:bg-slate-800"
            >
              {y} 行事曆
            </Link>
          ))}
        </div>
      </section>

      <DisclaimerNotice />
    </div>
  )
}
