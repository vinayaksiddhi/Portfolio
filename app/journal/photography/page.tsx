import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { getPublishedJournalBundle } from '@/lib/journal-data'
import PhotographyGalleryClient from '@/components/journal/PhotographyGalleryClient'

export const revalidate = 300

export const metadata = {
  title: 'Photography — The Journal',
  description: 'Curated photographs and visual albums captured by Siddhi Vinayak.',
}

export default async function JournalPhotographyPage() {
  const bundle = await getPublishedJournalBundle()

  return (
    <main className="px-5 md:px-10 py-14 md:py-20">
      <div className="max-w-[1440px] mx-auto space-y-16">
        <header className="pb-10 border-b border-rule-strong flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-vermilion mb-3">
              The Journal · Photography
            </p>
            <h1 className="font-sans text-[clamp(2.8rem,7vw,6rem)] font-medium leading-[0.92] tracking-[-0.04em]">
              Frames &amp; <span className="font-serif italic font-normal text-vermilion">light.</span>
            </h1>
          </div>
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-pencil">
            {bundle.photos.length} Photographs · {bundle.albums.length} Albums
          </p>
        </header>

        {bundle.albums.length > 0 && (
          <section className="space-y-6">
            <h2 className="font-mono text-[11px] uppercase tracking-[0.22em] text-graphite">
              Photo Albums
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {bundle.albums.map((album) => (
                <Link
                  key={album.id}
                  href={`/journal/photography/${album.slug}`}
                  className="bg-sheet border border-rule-strong overflow-hidden group flex flex-col"
                >
                  <div className="aspect-[16/10] bg-stone border-b border-rule overflow-hidden">
                    {album.coverImage ? (
                      // eslint-disable-next-line @next/next/no-img-element -- Mixed Blob/external cover
                      <img
                        src={album.coverImage}
                        alt={album.title}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center font-mono text-[10px] uppercase tracking-[0.2em] text-pencil">
                        No Cover
                      </div>
                    )}
                  </div>
                  <div className="p-5 flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <h3 className="font-sans text-lg font-medium truncate group-hover:text-vermilion transition-colors">
                        {album.title}
                      </h3>
                      <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-pencil mt-1">
                        {album.photoCount} {album.photoCount === 1 ? 'Frame' : 'Frames'}
                        {album.location ? ` · ${album.location}` : ''}
                      </p>
                    </div>
                    <ArrowRight className="w-4 h-4 shrink-0 text-vermilion" />
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        <section className="space-y-6">
          <h2 className="font-mono text-[11px] uppercase tracking-[0.22em] text-graphite">
            All Photographs
          </h2>
          <PhotographyGalleryClient photos={bundle.photos} />
        </section>
      </div>
    </main>
  )
}
