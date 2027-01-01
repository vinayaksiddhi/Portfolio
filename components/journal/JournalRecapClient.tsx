'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, MapPin, Calendar } from 'lucide-react'
import type { JournalRecapPayload } from '@/lib/journal-data'

function fmt(iso: string) {
  try {
    return new Date(iso).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })
  } catch {
    return ''
  }
}

export default function JournalRecapClient({ data }: { data: JournalRecapPayload }) {
  const maxMonthCount = Math.max(1, ...data.months.map((m) => m.count))
  const statItems = [
    { label: 'Photographs', value: data.stats.totalPhotos },
    { label: 'Travel Diaries', value: data.stats.totalTravels },
    { label: 'Blogs & Thoughts', value: data.stats.totalBlogs },
    { label: 'Life Moments', value: data.stats.totalLife },
    { label: 'Total Entries', value: data.stats.totalEntries },
    { label: 'Destinations', value: data.stats.destinationsCount },
    { label: 'Countries', value: data.stats.countriesCount },
  ]

  return (
    <div className="bg-ink text-paper min-h-screen">
      {/* A. CINEMATIC OPENING */}
      <section className="relative min-h-[82vh] flex flex-col justify-between px-5 md:px-10 pt-20 pb-12 overflow-hidden border-b border-rule-light">
        {data.settings.coverImage && (
          <div className="absolute inset-0">
            {/* eslint-disable-next-line @next/next/no-img-element -- Private/public cover photo */}
            <img
              src={data.settings.coverImage}
              alt={`${data.year} Year in Review cover`}
              className="w-full h-full object-cover opacity-35"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/60 to-ink/40" />
          </div>
        )}

        <div className="relative z-10 max-w-[1440px] w-full mx-auto flex flex-wrap items-center justify-between gap-4 font-mono text-[10px] uppercase tracking-[0.22em] text-paper/70">
          <span>Annual Yearbook · Automatic Edition</span>
          <Link
            href={`/journal/${data.year}`}
            className="inline-flex items-center gap-2 border border-rule-light px-3.5 py-1.5 hover:bg-paper hover:text-ink transition-colors"
          >
            View {data.year} Archive →
          </Link>
        </div>

        <div className="relative z-10 max-w-[1440px] w-full mx-auto py-12">
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="font-mono text-[11px] uppercase tracking-[0.26em] text-vermilion mb-4"
          >
            The Journal · Year in Review
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
            className="font-sans text-[clamp(5.2rem,19vw,16rem)] font-semibold leading-[0.82] tracking-[-0.05em] tabular-nums"
          >
            {data.year}
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.2 }}
            className="font-serif italic text-[clamp(1.4rem,2.8vw,2.4rem)] leading-[1.3] text-paper/85 max-w-3xl mt-6"
          >
            {data.settings.intro ||
              `Every frame captured, road taken, essay written, and quiet moment recorded throughout ${data.year} — automatically compiled from the live Journal archive.`}
          </motion.p>
        </div>

        <div className="relative z-10 max-w-[1440px] w-full mx-auto font-mono text-[10px] uppercase tracking-[0.22em] text-paper/55 flex flex-wrap gap-6">
          <span>{data.stats.totalEntries} Published Entries</span>
          <span>{data.stats.totalPhotos} Photographs</span>
          {data.stats.destinationsCount > 0 && (
            <span>{data.stats.destinationsCount} Recorded Places</span>
          )}
        </div>
      </section>

      {/* B. AUTOMATIC YEARLY STATISTICS */}
      <section className="py-20 md:py-28 px-5 md:px-10 bg-paper text-ink border-b border-rule">
        <div className="max-w-[1440px] mx-auto space-y-14">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-vermilion mb-2">
                01 — By The Numbers
              </p>
              <h2 className="font-sans text-3xl md:text-5xl font-medium tracking-[-0.035em]">
                {data.year} <span className="font-serif italic font-normal">ledger.</span>
              </h2>
            </div>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-pencil">
              Calculated live from published Neon records
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 border-t border-l border-rule-strong">
            {statItems.map((item) => (
              <div
                key={item.label}
                className="border-r border-b border-rule-strong bg-sheet p-5 flex flex-col justify-between gap-4"
              >
                <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-pencil">
                  {item.label}
                </span>
                <span className="font-sans text-4xl font-semibold tracking-[-0.04em] tabular-nums text-ink">
                  {String(item.value).padStart(2, '0')}
                </span>
              </div>
            ))}
          </div>

          {/* Monthly Activity Bar */}
          <div className="bg-sheet border border-rule-strong p-6 md:p-8">
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-graphite mb-6">
              Monthly Publishing Cadence (Jan – Dec)
            </p>
            <div className="grid grid-cols-12 gap-2 md:gap-4 items-end h-36">
              {data.months.map((m) => {
                const heightPct = m.count > 0 ? Math.max(14, (m.count / maxMonthCount) * 100) : 4
                return (
                  <a
                    key={m.monthIndex}
                    href={`#month-${m.monthIndex}`}
                    className="flex flex-col items-center justify-end h-full gap-2 group"
                  >
                    <span className="font-mono text-[9px] text-pencil opacity-0 group-hover:opacity-100 transition-opacity">
                      {m.count}
                    </span>
                    <div
                      className={`w-full transition-colors ${
                        m.count > 0 ? 'bg-vermilion group-hover:bg-ink' : 'bg-rule'
                      }`}
                      style={{ height: `${heightPct}%` }}
                    />
                    <span className="font-mono text-[9px] uppercase tracking-[0.1em] text-graphite">
                      {m.shortName}
                    </span>
                  </a>
                )
              })}
            </div>
          </div>
        </div>
      </section>

      {/* C. PHOTOGRAPHIC COLLAGE */}
      {data.featuredPhotos.length > 0 && (
        <section className="py-20 md:py-28 px-5 md:px-10 bg-ink text-paper border-b border-rule-light">
          <div className="max-w-[1440px] mx-auto space-y-12">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-vermilion mb-2">
                02 — Selected Frames
              </p>
              <h2 className="font-sans text-3xl md:text-5xl font-medium tracking-[-0.035em]">
                Photographs of <span className="font-serif italic font-normal text-ochre">{data.year}.</span>
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
              {data.featuredPhotos.map((photo, idx) => {
                const span =
                  idx === 0
                    ? 'md:col-span-7 aspect-[16/10]'
                    : idx === 1
                    ? 'md:col-span-5 aspect-[4/3]'
                    : 'md:col-span-4 aspect-[4/3]'
                return (
                  <motion.figure
                    key={photo.id}
                    initial={{ opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.65, delay: Math.min(idx * 0.05, 0.25) }}
                    className={`${span} relative overflow-hidden border border-rule-light bg-ink-soft group`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element -- Mixed Blob/external collage images */}
                    <img
                      src={photo.imageUrl}
                      alt={photo.title}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                    />
                    <figcaption className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-ink/85 to-transparent">
                      <p className="font-sans text-sm font-medium text-paper">{photo.title}</p>
                      {photo.caption && (
                        <p className="font-serif italic text-base text-paper/75 truncate">
                          {photo.caption}
                        </p>
                      )}
                    </figcaption>
                  </motion.figure>
                )
              })}
            </div>
          </div>
        </section>
      )}

      {/* D. FEATURED MEMORIES (Travel, Blogs, Life) */}
      {(data.featuredTravels.length > 0 ||
        data.featuredBlogs.length > 0 ||
        data.featuredLife.length > 0) && (
        <section className="py-20 md:py-28 px-5 md:px-10 bg-stone/60 text-ink border-b border-rule">
          <div className="max-w-[1440px] mx-auto space-y-14">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-cobalt mb-2">
                03 — Highlights
              </p>
              <h2 className="font-sans text-3xl md:text-5xl font-medium tracking-[-0.035em]">
                Stories &amp; <span className="font-serif italic font-normal text-vermilion">memories.</span>
              </h2>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {data.featuredTravels.map((t) => (
                <Link
                  key={t.id}
                  href={`/journal/travel/${t.slug}`}
                  className="bg-sheet border border-rule-strong group flex flex-col justify-between overflow-hidden"
                >
                  {t.coverImage && (
                    <div className="aspect-[16/10] overflow-hidden border-b border-rule bg-stone">
                      {/* eslint-disable-next-line @next/next/no-img-element -- Mixed Blob/external cover */}
                      <img
                        src={t.coverImage}
                        alt={t.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                      />
                    </div>
                  )}
                  <div className="p-6 space-y-2">
                    <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-forest">
                      Travel Diary · {t.destination}
                    </p>
                    <h3 className="font-sans text-2xl font-medium group-hover:text-vermilion transition-colors">
                      {t.title}
                    </h3>
                    {t.intro && (
                      <p className="font-sans text-sm text-graphite line-clamp-2">{t.intro}</p>
                    )}
                  </div>
                </Link>
              ))}

              {data.featuredBlogs.map((b) => (
                <Link
                  key={b.id}
                  href={`/journal/blogs/${b.slug}`}
                  className="bg-sheet border border-rule-strong p-6 flex flex-col justify-between gap-6 group hover:bg-ink hover:text-paper transition-colors"
                >
                  <div className="space-y-3">
                    <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-cobalt group-hover:text-ochre">
                      Blog · {b.readingTime} min read
                    </p>
                    <h3 className="font-serif italic text-3xl leading-tight">{b.title}</h3>
                    {b.excerpt && (
                      <p className="font-sans text-sm text-graphite group-hover:text-paper/75 line-clamp-3">
                        {b.excerpt}
                      </p>
                    )}
                  </div>
                  <span className="font-mono text-[10px] uppercase tracking-[0.18em]">
                    Read Essay →
                  </span>
                </Link>
              ))}

              {data.featuredLife.map((l) => (
                <div
                  key={l.id}
                  className="bg-sheet border border-rule-strong p-6 flex flex-col justify-between gap-4"
                >
                  {l.imageUrl && (
                    <div className="aspect-[16/10] overflow-hidden border border-rule bg-stone">
                      {/* eslint-disable-next-line @next/next/no-img-element -- Mixed Blob/external cover */}
                      <img src={l.imageUrl} alt={l.title} className="w-full h-full object-cover" />
                    </div>
                  )}
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-vermilion mb-1">
                      Life Lately
                    </p>
                    <h3 className="font-sans text-xl font-medium text-ink">{l.title}</h3>
                    {l.caption && (
                      <p className="font-serif italic text-lg text-graphite mt-1">{l.caption}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* E. JANUARY – DECEMBER TIMELINE */}
      <section className="py-20 md:py-28 px-5 md:px-10 bg-paper text-ink border-b border-rule">
        <div className="max-w-[1440px] mx-auto space-y-12">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-vermilion mb-2">
              04 — Month by Month
            </p>
            <h2 className="font-sans text-3xl md:text-5xl font-medium tracking-[-0.035em]">
              The {data.year} <span className="font-serif italic font-normal">timeline.</span>
            </h2>
          </div>

          <div className="divide-y divide-rule-strong border-y border-rule-strong">
            {data.months.map((m) => (
              <div
                key={m.monthIndex}
                id={`month-${m.monthIndex}`}
                className="py-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start scroll-mt-28"
              >
                <div className="lg:col-span-3 flex lg:flex-col justify-between gap-1">
                  <h3 className="font-sans text-2xl font-semibold tracking-[-0.025em] text-ink">
                    {m.monthName}
                  </h3>
                  <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-pencil">
                    {m.count} {m.count === 1 ? 'Entry' : 'Entries'}
                  </span>
                </div>

                <div className="lg:col-span-9">
                  {m.entries.length === 0 ? (
                    <p className="font-serif italic text-lg text-pencil">
                      A quiet month — nothing published in {m.monthName} {data.year}.
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {m.entries.map((entry) => (
                        <Link
                          key={`${entry.kind}-${entry.id}`}
                          href={entry.href}
                          className="bg-sheet border border-rule p-4 flex gap-4 hover:border-ink transition-colors group"
                        >
                          {entry.imageUrl && (
                            <div className="w-20 aspect-square shrink-0 overflow-hidden bg-stone border border-rule">
                              {/* eslint-disable-next-line @next/next/no-img-element -- Mixed Blob/external thumbnail */}
                              <img
                                src={entry.imageUrl}
                                alt={entry.title}
                                className="w-full h-full object-cover"
                              />
                            </div>
                          )}
                          <div className="min-w-0 flex flex-col justify-between">
                            <div>
                              <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-vermilion">
                                {entry.kind}
                              </p>
                              <p className="font-sans text-sm font-medium text-ink group-hover:text-vermilion transition-colors truncate">
                                {entry.title}
                              </p>
                            </div>
                            <div className="flex flex-wrap items-center gap-3 font-mono text-[9px] uppercase tracking-[0.14em] text-pencil pt-2">
                              <span className="inline-flex items-center gap-1">
                                <Calendar className="w-2.5 h-2.5" /> {fmt(entry.date)}
                              </span>
                              {entry.location && (
                                <span className="inline-flex items-center gap-1 truncate">
                                  <MapPin className="w-2.5 h-2.5" /> {entry.location}
                                </span>
                              )}
                            </div>
                          </div>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* F. CLOSING + YEAR NAVIGATION */}
      <section className="py-24 md:py-32 px-5 md:px-10 bg-ink text-paper">
        <div className="max-w-4xl mx-auto text-center space-y-8">
          <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-vermilion">
            End of {data.year} Chapter
          </p>
          <p className="font-serif italic text-[clamp(1.8rem,4vw,3.4rem)] leading-[1.2] text-paper">
            {data.settings.closingMessage ||
              `Here is to everything ${data.year} taught, every frame kept, and whatever the next chapter holds.`}
          </p>

          <div className="pt-10 border-t border-rule-light flex flex-wrap items-center justify-between gap-4 font-mono text-[11px] uppercase tracking-[0.2em]">
            {data.prevYear ? (
              <Link
                href={`/journal/${data.prevYear}/recap`}
                className="inline-flex items-center gap-2 hover:text-vermilion transition-colors"
              >
                <ArrowLeft className="w-4 h-4" /> {data.prevYear} Recap
              </Link>
            ) : (
              <Link
                href="/journal"
                className="inline-flex items-center gap-2 hover:text-vermilion transition-colors"
              >
                <ArrowLeft className="w-4 h-4" /> All Journal
              </Link>
            )}

            {data.nextYear ? (
              <Link
                href={`/journal/${data.nextYear}/recap`}
                className="inline-flex items-center gap-2 hover:text-vermilion transition-colors"
              >
                {data.nextYear} Recap <ArrowRight className="w-4 h-4" />
              </Link>
            ) : (
              <Link
                href={`/journal/${data.year}`}
                className="inline-flex items-center gap-2 hover:text-vermilion transition-colors"
              >
                Full {data.year} Archive <ArrowRight className="w-4 h-4" />
              </Link>
            )}
          </div>
        </div>
      </section>
    </div>
  )
}
