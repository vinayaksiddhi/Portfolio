import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, MapPin, Calendar } from 'lucide-react'
import { getJournalAlbumBySlug } from '@/lib/journal-data'
import PhotographyGalleryClient from '@/components/journal/PhotographyGalleryClient'

export const revalidate = 300

export async function generateMetadata({
  params,
}: {
  params: Promise<{ albumSlug: string }>
}) {
  const { albumSlug } = await params
  const data = await getJournalAlbumBySlug(albumSlug)
  if (!data) return { title: 'Album Not Found — The Journal' }
  return {
    title: `${data.album.title} — Photography`,
    description: data.album.description || `Photo album by Siddhi Vinayak.`,
  }
}

export default async function JournalAlbumPage({
  params,
}: {
  params: Promise<{ albumSlug: string }>
}) {
  const { albumSlug } = await params
  const data = await getJournalAlbumBySlug(albumSlug)
  if (!data) notFound()

  const { album, photos, otherAlbums } = data
  const loc = [album.city, album.country].filter(Boolean).join(', ') || album.location

  return (
    <main className="px-5 md:px-10 py-14 md:py-20">
      <div className="max-w-[1440px] mx-auto space-y-14">
        <div className="space-y-6 pb-10 border-b border-rule-strong">
          <Link
            href="/journal/photography"
            className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-graphite hover:text-vermilion transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> All Photography
          </Link>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-8">
              <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-vermilion mb-2">
                Photo Album · {album.category}
              </p>
              <h1 className="font-sans text-[clamp(2.4rem,6vw,5rem)] font-medium leading-[0.95] tracking-[-0.035em]">
                {album.title}
              </h1>
              {album.description && (
                <p className="font-sans text-base md:text-lg text-graphite leading-relaxed max-w-2xl mt-4">
                  {album.description}
                </p>
              )}
            </div>
            <div className="lg:col-span-4 flex flex-wrap lg:justify-end gap-4 font-mono text-[10px] uppercase tracking-[0.18em] text-pencil">
              {loc && (
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="w-3 h-3 text-vermilion" /> {loc}
                </span>
              )}
              {album.albumDate && (
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="w-3 h-3 text-cobalt" />
                  {new Date(album.albumDate).toLocaleDateString('en-IN', {
                    year: 'numeric',
                    month: 'short',
                  })}
                </span>
              )}
              <span>{photos.length} Photographs</span>
            </div>
          </div>
        </div>

        <PhotographyGalleryClient photos={photos} showCategoryFilter={false} />

        {otherAlbums.length > 0 && (
          <section className="pt-12 border-t border-rule space-y-6">
            <h2 className="font-mono text-[11px] uppercase tracking-[0.22em] text-graphite">
              More Albums
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {otherAlbums.map((a) => (
                <Link
                  key={a.id}
                  href={`/journal/photography/${a.slug}`}
                  className="bg-sheet border border-rule-strong p-5 hover:bg-ink hover:text-paper transition-colors"
                >
                  <p className="font-sans text-lg font-medium truncate">{a.title}</p>
                  <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-pencil mt-1">
                    {a.photoCount} Photos
                  </p>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  )
}
