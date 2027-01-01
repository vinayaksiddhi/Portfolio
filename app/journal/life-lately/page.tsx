import { MapPin, Calendar } from 'lucide-react'
import { getPublishedJournalBundle } from '@/lib/journal-data'

export const revalidate = 300

export const metadata = {
  title: 'Life Lately — The Journal',
  description: 'A chronological personal diary of everyday moments, snapshots, and notes.',
}

function fmt(iso: string | null) {
  if (!iso) return ''
  try {
    return new Date(iso).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    })
  } catch {
    return ''
  }
}

export default async function JournalLifeLatelyPage() {
  const { life } = await getPublishedJournalBundle()

  return (
    <main className="px-5 md:px-10 py-14 md:py-20">
      <div className="max-w-4xl mx-auto space-y-14">
        <header className="pb-10 border-b border-rule-strong flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-vermilion mb-3">
              The Journal · Personal Diary
            </p>
            <h1 className="font-sans text-[clamp(2.8rem,7vw,5.6rem)] font-medium leading-[0.92] tracking-[-0.04em]">
              Life <span className="font-serif italic font-normal text-vermilion">lately.</span>
            </h1>
          </div>
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-pencil">
            {life.length} {life.length === 1 ? 'Moment' : 'Moments'}
          </p>
        </header>

        {life.length === 0 ? (
          <div className="border border-dashed border-rule-strong bg-sheet p-14 text-center">
            <p className="font-serif italic text-3xl text-ink mb-2">Nothing pinned yet.</p>
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-pencil">
              Add everyday snapshots and notes from /admin/journal/life-lately.
            </p>
          </div>
        ) : (
          <div className="space-y-12 relative before:hidden md:before:block before:absolute before:left-[180px] before:top-0 before:bottom-0 before:w-px before:bg-rule">
            {life.map((entry) => {
              const loc = [entry.city, entry.country].filter(Boolean).join(', ') || entry.location
              return (
                <article
                  key={entry.id}
                  className="grid grid-cols-1 md:grid-cols-[180px_1fr] gap-4 md:gap-10 items-start"
                >
                  <div className="md:pr-6 md:text-right font-mono text-[10px] uppercase tracking-[0.18em] text-pencil space-y-1 pt-2">
                    <p className="text-ink inline-flex items-center gap-1.5">
                      <Calendar className="w-3 h-3 text-vermilion" />
                      {fmt(entry.entryDate || entry.publishedAt)}
                    </p>
                    {loc && (
                      <p className="flex md:justify-end items-center gap-1">
                        <MapPin className="w-3 h-3" /> {loc}
                      </p>
                    )}
                  </div>

                  <div className="bg-sheet border border-rule-strong p-6 space-y-4">
                    <h2 className="font-sans text-2xl font-medium tracking-[-0.02em] text-ink">
                      {entry.title}
                    </h2>
                    {entry.imageUrl && (
                      <div className="border border-rule overflow-hidden bg-stone">
                        {/* eslint-disable-next-line @next/next/no-img-element -- Mixed Blob/external moment */}
                        <img
                          src={entry.imageUrl}
                          alt={entry.title}
                          loading="lazy"
                          className="w-full max-h-[520px] object-cover"
                        />
                      </div>
                    )}
                    {entry.caption && (
                      <p className="font-serif italic text-xl text-ink/90 leading-snug">
                        “{entry.caption}”
                      </p>
                    )}
                    {entry.notes && (
                      <p className="font-sans text-sm md:text-base leading-relaxed text-graphite whitespace-pre-line">
                        {entry.notes}
                      </p>
                    )}
                    {entry.galleryImages.length > 0 && (
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
                        {entry.galleryImages.map((g, i) => (
                          // eslint-disable-next-line @next/next/no-img-element -- Mixed Blob/external gallery
                          <img
                            key={`${g}-${i}`}
                            src={g}
                            alt={`${entry.title} ${i + 1}`}
                            loading="lazy"
                            className="w-full aspect-square object-cover border border-rule"
                          />
                        ))}
                      </div>
                    )}
                    {entry.tags.length > 0 && (
                      <div className="flex flex-wrap gap-2 pt-2">
                        {entry.tags.map((t, i) => (
                          <span
                            key={`${t}-${i}`}
                            className="font-mono text-[9px] uppercase tracking-[0.16em] px-2 py-0.5 bg-paper border border-rule text-pencil"
                          >
                            #{t}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </div>
    </main>
  )
}
