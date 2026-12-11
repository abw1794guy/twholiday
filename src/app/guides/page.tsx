import Link from 'next/link'
import { formatGuideDateRange, getAllGuideEditorials, getGuideBySlug } from '@/lib/getGuides'
import { getAvailableYears } from '@/lib/getHolidays'

export function generateMetadata() {
  return {
    title: '連假請假攻略列表｜請幾天休最久',
    description:
      '台灣今年與明年連假請假攻略：春節、清明、端午、中秋、國慶等，說明請 X 休 Y 與注意事項。日期依政府開放資料。',
    alternates: { canonical: 'https://holiday.twtool.tw/guides' },
  }
}

export default function GuidesIndexPage() {
  const years = getAvailableYears()
  const all = getAllGuideEditorials().map((e) => getGuideBySlug(e.slug)!).filter(Boolean)

  return (
    <div className="min-h-screen bg-slate-50">
      <main className="max-w-3xl mx-auto px-4 py-10">
        <h1 className="text-3xl font-bold text-slate-900 mb-3">連假請假攻略</h1>
        <p className="text-slate-600 leading-relaxed mb-8">
          以「怎麼請最划算」為主。放假日期來自政府開放資料（今年＋明年）；請假建議為編輯整理。
        </p>

        {years.map((year) => {
          const list = all.filter((g) => g.year === year)
          const overview = list.find((g) => g.isYearOverview)
          const items = list.filter((g) => !g.isYearOverview)
          return (
            <section key={year} className="mb-10">
              <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
                <h2 className="text-xl font-bold text-slate-900">{year} 年</h2>
                <Link href={`/${year}/`} className="text-sm text-rose-700 hover:underline">
                  行事曆 →
                </Link>
              </div>
              {overview && (
                <Link
                  href={`/guides/${overview.slug}/`}
                  className="block mb-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 font-semibold text-amber-950 hover:border-amber-300"
                >
                  {overview.title}
                </Link>
              )}
              <ul className="space-y-2">
                {items.map((g) => (
                  <li key={g.slug}>
                    <Link
                      href={`/guides/${g.slug}/`}
                      className="flex flex-wrap items-baseline justify-between gap-2 rounded-lg border border-slate-200 bg-white px-4 py-3 hover:border-rose-300"
                    >
                      <span className="font-medium text-slate-900">{g.holidayName || g.title}</span>
                      <span className="text-sm text-slate-500">
                        {formatGuideDateRange(g.dateStart, g.dateEnd)}
                        {g.days ? ` · ${g.days}天` : ''}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )
        })}
      </main>
    </div>
  )
}
