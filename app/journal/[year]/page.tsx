import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowRight, ArrowLeft } from 'lucide-react'
import { getJournalYearData } from '@/lib/journal-data'

export const revalidate = 300

export async function generateMetadata({ params }: { params: Promise<{ year: string }> }) {
  const { year } = await params
  const yr = Number(year)
  if (!/^\d{4}$/.test(year) || !Number.isInteger(yr)) {
    return { title: 'Archive Not Found — The Journal' }
  }
  return {
    title: `${yr} Archive — The Journal`,
    description: `Every photograph, travel diary, blog, and life moment published in ${yr}.`,
  }
}

export default async function JournalYearArchivePage({
  params,
}: {
  params: Promise<{ year: string }>
}) {
  const { year } = await params
  if (!/^\d{4}$/.test(year)) notFound()
  const yr = Number(year)

  const data = await getJournalYearData(yr)
  if (!data) notFound()

  return (
    <main className="px-5 md:px-10 py-14 md:py-20">
      <div className="max-w-[1440px] mx-auto space-y-16">
        <header className="pb-10 border-b border-rule-strong flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-vermilion mb-2">
              Yearly Archive · Dynamic Edition
            </p>
            <h1 className="font-sans text-[clamp(3.6rem,11vw,8.5rem)] font-semibold leading-[0.86] tracking-[-0.045em] tabular-nums">
              {data.year}
            </h1>
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-pencil mt-4">
              {data.stats.totalEntries} Published · {data.stats.totalPhotos} Photos ·{' '}
              {data.stats.totalTravels} Travels · {data.stats.totalBlogs} Blogs ·{' '}
              {data.stats.totalLife} Moments
            </p>
          </div>
          {data.settings.visible && (
            <Link
              href={`/journal/${data.year}/recap`}
              className="inline-flex items-center gap-2.5 px-6 py-3.5 bg-ink text-paper font-mono text-[11px] uppercase tracking-[0.2em] hover:bg-vermilion transition-colors self-start md:self-auto"
            >
              Open {data.year} Recap <ArrowRight className="w-4 h-4" />
            </Link>
          )}
        </header>

        {/* Monthly Index Timeline */}
        <section className="divide-y divide-rule-strong border-y border-rule-strong">
          {data.months.map((m) => (
            <div key={m.monthIndex} className="py-8 grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-3 flex lg:flex-col justify-between gap-1">
                <h2 className="font-sans text-2xl font-medium">{m.monthName}</h2>
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-pencil">
                  {m.count} {m.count === 1 ? 'Entry' : 'Entries'}
                </span>
              </div>
              <div className="lg:col-span-9">
                {m.entries.length === 0 ? (
                  <p className="font-serif italic text-lg text-pencil">No entries published.</p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {m.entries.map((entry) => (
                      <Link
                        key={`${entry.kind}-${entry.id}`}
                        href={entry.href}
                        className="bg-sheet border border-rule-strong p-4 hover:border-vermilion transition-colors group"
                      >
                        {entry.imageUrl && (
                          <div className="aspect-[16/10] bg-stone border border-rule overflow-hidden mb-3">
                            {/* eslint-disable-next-line @next/next/no-img-element -- Mixed Blob/external thumbnail */}
                            <img
                              src={entry.imageUrl}
                              alt={entry.title}
                              loading="lazy"
                              className="w-full h-full object-cover"
                            />
                          </div>
                        )}
                        <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-vermilion">
                          {entry.kind}
                        </p>
                        <p className="font-sans text-sm font-medium mt-0.5 group-hover:text-vermilion transition-colors truncate">
                          {entry.title}
                        </p>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </section>

        {/* Prev / Next Year */}
        <footer className="flex flex-wrap items-center justify-between gap-4 font-mono text-[11px] uppercase tracking-[0.2em]">
          {data.prevYear ? (
            <Link
              href={`/journal/${data.prevYear}`}
              className="inline-flex items-center gap-2 hover:text-vermilion transition-colors"
            >
              <ArrowLeft className="w-4 h-4" /> {data.prevYear} Archive
            </Link>
          ) : (
            <Link
              href="/journal"
              className="inline-flex items-center gap-2 hover:text-vermilion transition-colors"
            >
              <ArrowLeft className="w-4 h-4" /> Back to Journal
            </Link>
          )}
          {data.nextYear && (
            <Link
              href={`/journal/${data.nextYear}`}
              className="inline-flex items-center gap-2 hover:text-vermilion transition-colors"
            >
              {data.nextYear} Archive <ArrowRight className="w-4 h-4" />
            </Link>
          )}
        </footer>
      </div>
    </main>
  )
}
