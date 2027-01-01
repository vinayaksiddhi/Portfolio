'use client'

import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, ChevronLeft, ChevronRight, MapPin, Calendar } from 'lucide-react'
import type { JournalPhotoDTO } from '@/lib/journal-data'

const ASPECT_CLASSES: Record<string, string> = {
  portrait: 'aspect-[3/4]',
  square: 'aspect-square',
  wide: 'aspect-[16/9]',
  landscape: 'aspect-[4/3]',
}

function formatDate(iso: string | null) {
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

export default function PhotographyGalleryClient({
  photos,
  showCategoryFilter = true,
}: {
  photos: JournalPhotoDTO[]
  showCategoryFilter?: boolean
}) {
  const [category, setCategory] = useState('All')
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null)

  const categories = ['All', ...Array.from(new Set(photos.map((p) => p.category).filter(Boolean)))]
  const visible = category === 'All' ? photos : photos.filter((p) => p.category === category)

  useEffect(() => {
    if (lightboxIdx === null) return undefined
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIdx(null)
      if (e.key === 'ArrowRight') setLightboxIdx((i) => (i === null ? null : (i + 1) % visible.length))
      if (e.key === 'ArrowLeft')
        setLightboxIdx((i) => (i === null ? null : (i - 1 + visible.length) % visible.length))
    }
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKey)
    }
  }, [lightboxIdx, visible.length])

  const activePhoto = lightboxIdx !== null ? visible[lightboxIdx] : null

  return (
    <div className="space-y-8">
      {showCategoryFilter && categories.length > 2 && (
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => {
                setCategory(cat)
                setLightboxIdx(null)
              }}
              className={`px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.2em] border transition-colors ${
                category === cat
                  ? 'bg-ink text-paper border-ink'
                  : 'border-rule-strong text-graphite bg-sheet hover:border-ink hover:text-ink'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      )}

      {visible.length === 0 ? (
        <div className="border border-dashed border-rule-strong bg-sheet p-14 text-center">
          <p className="font-serif italic text-3xl text-ink mb-2">No photographs published yet.</p>
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-pencil">
            Upload frames from /admin/journal/photography to populate this contact sheet.
          </p>
        </div>
      ) : (
        /* Editorial masonry layout using CSS columns for true mixed aspect ratios */
        <div className="columns-1 sm:columns-2 lg:columns-3 gap-6 space-y-6">
          {visible.map((photo, idx) => {
            const loc = [photo.city, photo.country].filter(Boolean).join(', ') || photo.location
            return (
              <motion.figure
                key={photo.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.55, delay: Math.min(idx * 0.03, 0.25) }}
                className="break-inside-avoid bg-sheet border border-rule-strong overflow-hidden group"
              >
                <button
                  type="button"
                  onClick={() => setLightboxIdx(idx)}
                  data-cursor="VIEW"
                  className="block w-full text-left overflow-hidden"
                >
                  <div
                    className={`relative w-full overflow-hidden bg-stone ${
                      ASPECT_CLASSES[photo.aspectRatio] || ASPECT_CLASSES.landscape
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element -- Mixed aspect ratios and private Blob proxy URLs */}
                    <img
                      src={photo.imageUrl}
                      alt={photo.title}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                    />
                  </div>
                </button>
                <figcaption className="p-4 flex flex-col gap-1.5">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="font-sans text-sm font-medium text-ink truncate">
                      {photo.title}
                    </h3>
                    <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-vermilion shrink-0">
                      {photo.category}
                    </span>
                  </div>
                  {photo.caption && (
                    <p className="font-serif italic text-base text-graphite leading-snug line-clamp-2">
                      {photo.caption}
                    </p>
                  )}
                  <div className="flex flex-wrap items-center gap-3 pt-1 font-mono text-[10px] uppercase tracking-[0.14em] text-pencil">
                    {loc && <span>{loc}</span>}
                    {(photo.capturedAt || photo.publishedAt) && (
                      <span>{formatDate(photo.capturedAt || photo.publishedAt)}</span>
                    )}
                  </div>
                </figcaption>
              </motion.figure>
            )
          })}
        </div>
      )}

      {/* Fullscreen Lightbox */}
      <AnimatePresence>
        {activePhoto && lightboxIdx !== null && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={activePhoto.title}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={() => setLightboxIdx(null)}
            className="fixed inset-0 z-[260] bg-ink/95 text-paper flex flex-col justify-between p-4 md:p-8"
          >
            {/* Top Bar */}
            <div
              className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.22em] text-paper/65"
              onClick={(e) => e.stopPropagation()}
            >
              <span>
                Plate {String(lightboxIdx + 1).padStart(2, '0')} /{' '}
                {String(visible.length).padStart(2, '0')}
              </span>
              <button
                type="button"
                onClick={() => setLightboxIdx(null)}
                className="inline-flex items-center gap-2 px-3 py-1.5 border border-rule-light text-paper hover:bg-vermilion hover:border-vermilion transition-colors"
              >
                Close <X className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Image Stage */}
            <div
              className="relative flex-1 min-h-0 flex items-center justify-center my-4"
              onClick={(e) => e.stopPropagation()}
            >
              {visible.length > 1 && (
                <button
                  type="button"
                  aria-label="Previous photograph"
                  onClick={() =>
                    setLightboxIdx((lightboxIdx - 1 + visible.length) % visible.length)
                  }
                  className="absolute left-0 md:left-4 z-10 p-3 bg-ink/70 border border-rule-light text-paper hover:bg-vermilion transition-colors"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
              )}

              {/* eslint-disable-next-line @next/next/no-img-element -- Fullscreen uncropped lightbox */}
              <img
                src={activePhoto.imageUrl}
                alt={activePhoto.title}
                className="max-h-[68vh] max-w-full object-contain border border-rule-light"
              />

              {visible.length > 1 && (
                <button
                  type="button"
                  aria-label="Next photograph"
                  onClick={() => setLightboxIdx((lightboxIdx + 1) % visible.length)}
                  className="absolute right-0 md:right-4 z-10 p-3 bg-ink/70 border border-rule-light text-paper hover:bg-vermilion transition-colors"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              )}
            </div>

            {/* Metadata Bar */}
            <div
              onClick={(e) => e.stopPropagation()}
              className="max-w-4xl w-full mx-auto border-t border-rule-light pt-4 flex flex-col sm:flex-row sm:items-end justify-between gap-4"
            >
              <div>
                <h2 className="font-sans text-xl font-medium text-paper">{activePhoto.title}</h2>
                {activePhoto.caption && (
                  <p className="font-serif italic text-lg text-paper/80 mt-0.5">
                    {activePhoto.caption}
                  </p>
                )}
                {activePhoto.description && (
                  <p className="font-sans text-sm text-paper/65 mt-1.5 max-w-2xl leading-relaxed">
                    {activePhoto.description}
                  </p>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-4 font-mono text-[10px] uppercase tracking-[0.18em] text-paper/60 shrink-0">
                {([activePhoto.city, activePhoto.country].filter(Boolean).join(', ') ||
                  activePhoto.location) && (
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="w-3 h-3 text-vermilion" />
                    {[activePhoto.city, activePhoto.country].filter(Boolean).join(', ') ||
                      activePhoto.location}
                  </span>
                )}
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="w-3 h-3 text-ochre" />
                  {formatDate(activePhoto.capturedAt || activePhoto.publishedAt)}
                </span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
