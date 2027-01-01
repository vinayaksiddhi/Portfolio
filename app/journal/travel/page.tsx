import Link from 'next/link'
import { MapPin, Calendar } from 'lucide-react'
import { getPublishedJournalBundle } from '@/lib/journal-data'

export const revalidate = 300

export const metadata = {
  title: 'Travel Diaries — The Journal',
  description: 'Travel stories, field observations, and photo journals by Siddhi Vinayak.',
}

function fmt(iso: string | null) {
  if (!iso) return ''
  try {
    return new Date(iso).toLocaleDateString('en-IN', { year: 'numeric', month: 'short' })
  } catch {
    return ''
  }
}

export default async function JournalTravelPage() {
  const { travels } = await getPublishedJournalBundle()

  return (
    <main className="px-5 md:px-10 py-14 md:py-20">
      <div className="max-w-[1440px] mx-auto space-y-14">
        <header className="pb-10 border-b border-rule-strong flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-forest mb-3">
              The Journal · Travel Diaries
            </p>
            <h1 className="font-sans text-[clamp(2.8rem,7vw,6rem)] font-medium leading-[0.92] tracking-[-0.04em]">
              Roads &amp; <span className="font-serif italic font-normal text-forest">places.</span>
            </h1>
          </div>
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-pencil">
            {travels.length} {travels.length === 1 ? 'Story' : 'Stories'}
          </p>
        </header>

        {travels.length === 0 ? (
          <div className="border border-dashed border-rule-strong bg-sheet p-14 text-center">
            <p className="font-serif italic text-3xl text-ink mb-2">No travel stories yet.</p>
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-pencil">
              Publish your first trip from /admin/journal/travel.
            </p>
          </div>
        ) : (
          <div className="space-y-16">
            {travels.map((t, idx) => (
              <Link
                key={t.id}
                href={`/journal/travel/${t.slug}`}
                className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center pt-10 border-t border-rule group"
              >
                <div className={`lg:col-span-7 ${idx % 2 === 1 ? 'lg:order-2' : ''}`}>
                  <div className="aspect-[16/10] bg-stone border border-rule-strong overflow-hidden">
                    {t.coverImage ? (
                      // eslint-disable-next-line @next/next/no-img-element -- Mixed Blob/external cover
                      <img
                        src={t.coverImage}
                        alt={t.title}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center font-mono text-[10px] uppercase tracking-[0.2em] text-pencil">
                        No Cover Photograph
                      </div>
                    )}
                  </div>
                </div>
                <div className={`lg:col-span-5 space-y-4 ${idx % 2 === 1 ? 'lg:order-1' : ''}`}>
                  <div className="flex flex-wrap items-center gap-4 font-mono text-[10px] uppercase tracking-[0.2em] text-forest">
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="w-3 h-3" />
                      {[t.destination, t.country].filter(Boolean).join(', ')}
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-pencil">
                      <Calendar className="w-3 h-3" />
                      {fmt(t.startDate || t.publishedAt)}
                    </span>
                  </div>
                  <h2 className="font-sans text-3xl md:text-4xl font-medium tracking-[-0.03em] group-hover:text-vermilion transition-colors">
                    {t.title}
                  </h2>
                  {t.intro && (
                    <p className="font-sans text-base text-graphite leading-relaxed">{t.intro}</p>
                  )}
                  <span className="inline-block font-mono text-[11px] uppercase tracking-[0.2em] border-b border-ink pb-0.5 group-hover:text-vermilion group-hover:border-vermilion transition-colors">
                    Read Travel Diary →
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </main>
  )
}
