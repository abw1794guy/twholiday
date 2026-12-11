import Link from 'next/link'

const links = [
  { href: '/', label: '行事曆' },
  { href: '/about/', label: '關於' },
  { href: '/privacy/', label: '隱私' },
  { href: '/contact/', label: '聯絡' },
]

export function SiteHeader() {
  return (
    <header className="border-b border-slate-200 bg-white/90 backdrop-blur sticky top-0 z-40">
      <div className="max-w-5xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <Link href="/" className="font-bold text-slate-900 tracking-tight">
          台灣國定假日請假攻略
        </Link>
        <nav className="flex flex-wrap gap-1" aria-label="主選單">
          {links.map((l) => (
            <Link
              key={l.href}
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
