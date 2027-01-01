import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, MapPin, Calendar } from 'lucide-react'
import { getJournalTravelBySlug } from '@/lib/journal-data'
import MarkdownContent from '@/components/journal/MarkdownContent'

export const revalidate = 300

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const data = await getJournalTravelBySlug(slug)
  if (!data) return { title: 'Travel Diary Not Found — The Journal' }
  return {
    title: `${data.travel.title} — Travel Diaries`,
    description: data.travel.intro || `Travel diary from ${data.travel.destination}.`,
  }
}

function fmt(iso: string | null) {
  if (!iso) return ''
  try {
    return new Date(iso).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    })
  } catch {
    return ''
  }
}

export default async function JournalTravelDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const data = await getJournalTravelBySlug(slug)
  if (!data) notFound()

  const { travel, related } = data

  return (
    <article className="bg-paper text-ink">
      {/* Cover Hero */}
      <header className="px-5 md:px-10 pt-12 pb-12 border-b border-rule">
        <div className="max-w-5xl mx-auto space-y-6">
          <Link
            href="/journal/travel"
            className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-graphite hover:text-vermilion transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> All Travel Diaries
          </Link>

          <div className="flex flex-wrap items-center gap-4 font-mono text-[10px] uppercase tracking-[0.22em] text-forest">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5" />
              {[travel.destination, travel.city, travel.country].filter(Boolean).join(' · ')}
            </span>
            <span className="inline-flex items-center gap-1.5 text-pencil">
              <Calendar className="w-3.5 h-3.5" />
              {fmt(travel.startDate || travel.publishedAt)}
              {travel.endDate ? ` — ${fmt(travel.endDate)}` : ''}
            </span>
          </div>

          <h1 className="font-sans text-[clamp(2.4rem,6vw,5rem)] font-semibold leading-[0.95] tracking-[-0.04em]">
            {travel.title}
          </h1>

          {travel.intro && (
            <p className="font-serif italic text-2xl md:text-3xl leading-[1.35] text-ink/85">
              {travel.intro}
            </p>
          )}
        </div>
      </header>

      {travel.coverImage && (
        <div className="max-w-[1440px] mx-auto px-5 md:px-10 pt-10">
          <div className="aspect-[16/9] border border-rule-strong bg-stone overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element -- Mixed Blob/external cover */}
            <img
              src={travel.coverImage}
              alt={travel.title}
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      )}

      {/* Body */}
      <div className="max-w-4xl mx-auto px-5 md:px-10 py-14 md:py-20 space-y-12">
        {travel.story && <MarkdownContent content={travel.story} />}

        {travel.placesVisited.length > 0 && (
          <section className="bg-sheet border border-rule-strong p-6 md:p-8 space-y-4">
            <h2 className="font-mono text-[10px] uppercase tracking-[0.22em] text-forest">
              Places Visited ({travel.placesVisited.length})
            </h2>
            <div className="flex flex-wrap gap-2.5">
              {travel.placesVisited.map((place, i) => (
                <span
                  key={`${place}-${i}`}
                  className="px-3 py-1.5 border border-rule-strong bg-paper font-mono text-[11px] uppercase tracking-[0.14em]"
                >
                  {place}
                </span>
              ))}
            </div>
          </section>
        )}

        {(travel.experiences || travel.observations) && (
          <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {travel.experiences && (
              <div className="bg-stone/50 border border-rule-strong p-6 space-y-3">
                <h2 className="font-mono text-[10px] uppercase tracking-[0.22em] text-vermilion">
                  Personal Experiences
                </h2>
                <p className="font-sans text-sm md:text-base leading-relaxed text-ink/85 whitespace-pre-line">
                  {travel.experiences}
                </p>
              </div>
            )}
            {travel.observations && (
              <div className="bg-stone/50 border border-rule-strong p-6 space-y-3">
                <h2 className="font-mono text-[10px] uppercase tracking-[0.22em] text-cobalt">
                  Field Observations
                </h2>
                <p className="font-sans text-sm md:text-base leading-relaxed text-ink/85 whitespace-pre-line">
                  {travel.observations}
                </p>
              </div>
            )}
          </section>
        )}

        {travel.galleryImages.length > 0 && (
          <section className="space-y-6 pt-6 border-t border-rule">
            <h2 className="font-mono text-[10px] uppercase tracking-[0.22em] text-graphite">
              Trip Gallery ({travel.galleryImages.length})
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {travel.galleryImages.map((g, idx) => (
                <figure key={`${g.url}-${idx}`} className="bg-sheet border border-rule-strong overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element -- Mixed Blob/external gallery */}
                  <img
                    src={g.url}
                    alt={g.caption || `${travel.destination} photo ${idx + 1}`}
                    loading="lazy"
                    className="w-full aspect-[4/3] object-cover"
                  />
                  {g.caption && (
                    <figcaption className="p-3 font-serif italic text-base text-graphite">
                      {g.caption}
                    </figcaption>
                  )}
                </figure>
              ))}
            </div>
          </section>
        )}
      </div>

      {related.length > 0 && (
        <section className="px-5 md:px-10 py-16 border-t border-rule bg-stone/40">
          <div className="max-w-[1440px] mx-auto space-y-8">
            <h2 className="font-mono text-[11px] uppercase tracking-[0.22em] text-graphite">
              Related Travel Stories
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {related.map((r) => (
                <Link
                  key={r.id}
                  href={`/journal/travel/${r.slug}`}
                  className="bg-sheet border border-rule-strong p-6 hover:bg-ink hover:text-paper transition-colors"
                >
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-forest">
                    {r.destination}
                  </p>
                  <h3 className="font-sans text-xl font-medium mt-2">{r.title}</h3>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </article>
  )
}
