import Image from 'next/image'
import Link from 'next/link'
import { getAvailableYears } from '@/lib/getHolidays'

export function SiteHeader() {
  const years = getAvailableYears()
  const calendarHref = years[0] ? `/${years[0]}/` : '/'

  const links = [
    { href: '/', label: '首頁' },
    { href: '/guides/', label: '連假攻略' },
    { href: calendarHref, label: '行事曆' },
    { href: '/about/', label: '關於' },
  ]

  return (
    <header className="border-b border-slate-200 bg-white/90 backdrop-blur sticky top-0 z-40">
      <div className="max-w-5xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-2 font-bold text-slate-900 tracking-tight"
        >
          <Image
            src="/favicon.png"
            alt=""
            width={32}
            height={32}
            className="rounded-md"
            priority
          />
          <span>台灣連假請假攻略</span>
        </Link>
        <nav className="flex flex-wrap gap-1" aria-label="主選單">
          {links.map((l) => (
            <Link
              key={l.href + l.label}
              href={l.href}
              className="rounded-lg px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition"
            >
              {l.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  )
}
