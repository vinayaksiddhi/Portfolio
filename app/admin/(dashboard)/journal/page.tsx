import Link from 'next/link'
import { ArrowRight, ExternalLink } from 'lucide-react'
import { getJournalAdminOverview } from '@/lib/journal-admin-queries'

export const dynamic = 'force-dynamic'

export default async function AdminJournalOverviewPage() {
  const { stats, availableYears, recentEntries } = await getJournalAdminOverview()

  const cards = [
    { label: 'Photographs', value: stats.photosTotal, sub: `${stats.photosPublished} published`, href: '/admin/journal/photography' },
    { label: 'Albums', value: stats.albumsTotal, sub: 'Curated collections', href: '/admin/journal/albums' },
    { label: 'Travel Diaries', value: stats.travelsTotal, sub: `${stats.travelsPublished} published`, href: '/admin/journal/travel' },
    { label: 'Blogs', value: stats.blogsTotal, sub: `${stats.blogsPublished} published`, href: '/admin/journal/blogs' },
    { label: 'Life Lately', value: stats.lifeTotal, sub: `${stats.lifePublished} published`, href: '/admin/journal/life-lately' },
    { label: 'Recap Years', value: stats.recapYears, sub: 'Auto-detected', href: '/admin/journal/recaps' },
  ]

  return (
    <div className="space-y-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-rule-strong">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-vermilion mb-2">
            The Journal · Studio CMS
          </p>
          <h1 className="font-sans text-3xl md:text-4xl font-semibold tracking-[-0.03em]">
            Journal <span className="font-serif italic font-normal text-vermilion">Overview.</span>
          </h1>
          <p className="font-sans text-sm text-graphite mt-1">
            Yearly archives and recaps update automatically whenever you publish or edit entries.
          </p>
        </div>
        <Link
          href="/journal"
          target="_blank"
          className="inline-flex items-center gap-2 px-4 py-2.5 border border-rule-strong bg-sheet font-mono text-[10px] uppercase tracking-[0.2em] hover:bg-ink hover:text-paper transition-colors self-start sm:self-auto"
        >
          Open /journal <ExternalLink className="w-3.5 h-3.5" />
        </Link>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-3 border-t border-l border-rule-strong">
        {cards.map((c) => (
          <Link
            key={c.label}
            href={c.href}
            className="border-r border-b border-rule-strong bg-sheet p-5 hover:bg-ink hover:text-paper transition-colors group flex flex-col justify-between gap-4"
          >
            <div className="flex justify-between font-mono text-[10px] uppercase tracking-[0.18em]">
              <span className="text-pencil group-hover:text-paper/60">{c.label}</span>
              <ArrowRight className="w-3.5 h-3.5 text-vermilion opacity-0 group-hover:opacity-100" />
            </div>
            <div>
              <p className="font-sans text-4xl font-semibold tabular-nums">
                {String(c.value).padStart(2, '0')}
              </p>
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-pencil group-hover:text-paper/60 mt-1">
                {c.sub}
              </p>
            </div>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 bg-sheet border border-rule-strong p-6 space-y-4">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-vermilion pb-3 border-b border-rule">
            Detected Archive Years
          </p>
          {availableYears.length === 0 ? (
            <p className="font-sans text-sm text-graphite">
              Publish any entry to automatically create its archive &amp; recap year.
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {availableYears.map((yr) => (
                <Link
                  key={yr}
                  href={`/journal/${yr}/recap`}
                  target="_blank"
                  className="px-4 py-2 border border-rule-strong bg-paper font-mono text-xs hover:bg-ink hover:text-paper transition-colors"
                >
                  {yr} Recap ↗
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-7 bg-sheet border border-rule-strong p-6 space-y-4">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-vermilion pb-3 border-b border-rule">
            Recent Journal Entries
          </p>
          {recentEntries.length === 0 ? (
            <p className="font-sans text-sm text-graphite">No entries yet.</p>
          ) : (
            <ul className="divide-y divide-rule">
              {recentEntries.map((e) => (
                <li key={`${e.kind}-${e.id}`} className="py-3 flex items-center justify-between gap-4">
                  <Link href={e.href} className="min-w-0 hover:text-vermilion transition-colors">
                    <p className="font-sans text-sm font-medium truncate">{e.title}</p>
                    <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-pencil">
                      {e.kind} · {e.published ? 'Published' : 'Draft'}
                    </p>
                  </Link>
                  <span className="font-mono text-[10px] text-pencil shrink-0">
                    {e.date.slice(0, 10)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  )
}
