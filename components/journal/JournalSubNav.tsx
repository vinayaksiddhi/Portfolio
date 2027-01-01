'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'

const JOURNAL_LINKS = [
  { href: '/journal', label: 'All', exact: true },
  { href: '/journal/photography', label: 'Photography' },
  { href: '/journal/travel', label: 'Travel Diaries' },
  { href: '/journal/blogs', label: 'Blogs & Thoughts' },
  { href: '/journal/life-lately', label: 'Life Lately' },
]

export default function JournalSubNav({ years = [] }: { years?: number[] }) {
  const pathname = usePathname()

  return (
    <div className="bg-paper/95 backdrop-blur-sm border-b border-rule sticky top-16 z-[100]">
      <div className="max-w-[1440px] mx-auto px-5 md:px-10 py-3 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-5 overflow-x-auto no-scrollbar">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-pencil hover:text-vermilion transition-colors shrink-0 pr-4 border-r border-rule"
          >
            <ArrowLeft className="w-3 h-3" />
            Portfolio
          </Link>
          <nav aria-label="Journal categories" className="flex items-center gap-5 shrink-0">
            {JOURNAL_LINKS.map((item) => {
              const active = item.exact
                ? pathname === item.href
                : pathname?.startsWith(item.href)
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`font-mono text-[10px] uppercase tracking-[0.2em] pb-1 border-b transition-colors whitespace-nowrap ${
                    active
                      ? 'text-vermilion border-vermilion'
                      : 'text-graphite border-transparent hover:text-ink'
                  }`}
                >
                  {item.label}
                </Link>
              )
            })}
          </nav>
        </div>

        {years.length > 0 && (
          <div className="hidden sm:flex items-center gap-2 shrink-0">
            <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-pencil mr-1">
              Archives
            </span>
            {years.slice(0, 4).map((yr) => {
              const active = pathname?.startsWith(`/journal/${yr}`)
              return (
                <Link
                  key={yr}
                  href={`/journal/${yr}`}
                  className={`font-mono text-[10px] px-2 py-0.5 border transition-colors ${
                    active
                      ? 'bg-ink text-paper border-ink'
                      : 'border-rule-strong text-graphite hover:border-vermilion hover:text-vermilion'
                  }`}
                >
                  {yr}
                </Link>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
