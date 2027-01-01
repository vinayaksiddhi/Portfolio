import Link from 'next/link'
import { ArrowRight, MapPin, Clock, Calendar } from 'lucide-react'
import { getJournalHomeData } from '@/lib/journal-data'

export const revalidate = 300

function fmt(iso: string) {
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

export default async function JournalHomePage() {
  const data = await getJournalHomeData()
  const hasAnyContent =
    data.totals.photos +
      data.totals.travels +
      data.totals.blogs +
      data.totals.life +
      data.totals.albums >
    0

  const latestYear = data.years.find((y) => y.recapVisible) ?? null

  return (
    <main className="bg-paper text-ink">
      {/* Masthead */}
      <section className="px-5 md:px-10 pt-14 md:pt-20 pb-14 border-b border-rule drafting-grid">
        <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-end">
          <div className="lg:col-span-8">
            <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-vermilion mb-4">
              Digital Magazine · Travel · Frames · Notes
            </p>
            <h1 className="font-sans text-[clamp(3.2rem,10vw,8.8rem)] font-semibold leading-[0.88] tracking-[-0.045em] uppercase text-ink">
              The <span className="font-serif italic font-normal text-vermilion normal-case">Journal.</span>
            </h1>
          </div>

          <div className="lg:col-span-4 space-y-5">
            <p className="font-sans text-base md:text-lg leading-[1.65] text-graphite">
              A quiet, living archive beyond code — travel diaries, street and landscape frames,
              long-form thoughts, and everyday moments collected year by year.
            </p>
            <div className="flex flex-wrap gap-3 font-mono text-[10px] uppercase tracking-[0.18em] text-pencil">
              <span>{data.totals.photos} Photos</span>
              <span>·</span>
              <span>{data.totals.travels} Travels</span>
              <span>·</span>
              <span>{data.totals.blogs} Blogs</span>
              <span>·</span>
              <span>{data.totals.life} Moments</span>
            </div>
          </div>
        </div>
      </section>

      {!hasAnyContent ? (
        <section className="px-5 md:px-10 py-24 md:py-32">
          <div className="max-w-3xl mx-auto border border-dashed border-rule-strong bg-sheet p-10 md:p-16 text-center space-y-5">
            <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-vermilion">
              Issue 00 · Blank Pages
            </p>
            <h2 className="font-serif italic text-3xl md:text-5xl text-ink leading-tight">
              The press is warm — waiting for the first story.
            </h2>
            <p className="font-sans text-sm md:text-base text-graphite max-w-lg mx-auto leading-relaxed">
              Nothing has been hardcoded here. Once you publish photographs, travel diaries, blog
              essays, or life notes from <code className="font-mono">/admin/journal</code>, this
              magazine and its automatic yearly recaps fill themselves automatically.
            </p>
          </div>
        </section>
      ) : (
        <>
          {/* Featured Photograph Lead */}
          {data.featuredPhoto && (
            <section className="px-5 md:px-10 py-14 md:py-20 border-b border-rule">
              <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
                <div className="lg:col-span-8">
                  <Link
                    href="/journal/photography"
                    className="block overflow-hidden border border-rule-strong bg-stone group"
                  >
                    <div className="aspect-[16/10] w-full overflow-hidden">
                      {/* eslint-disable-next-line @next/next/no-img-element -- Mixed Blob/external cover */}
                      <img
                        src={data.featuredPhoto.imageUrl}
                        alt={data.featuredPhoto.title}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                      />
                    </div>
                  </Link>
                </div>
                <div className="lg:col-span-4 space-y-4">
                  <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-vermilion">
                    Featured Plate · {data.featuredPhoto.category}
                  </p>
                  <h2 className="font-sans text-3xl md:text-4xl font-medium tracking-[-0.03em] leading-tight">
                    {data.featuredPhoto.title}
                  </h2>
                  {data.featuredPhoto.caption && (
                    <p className="font-serif italic text-xl text-graphite leading-snug">
                      {data.featuredPhoto.caption}
                    </p>
                  )}
                  <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-pencil">
                    {[data.featuredPhoto.city, data.featuredPhoto.country]
                      .filter(Boolean)
                      .join(', ') || data.featuredPhoto.location}{' '}
                    {data.featuredPhoto.capturedAt
                      ? `· ${fmt(data.featuredPhoto.capturedAt)}`
                      : `· ${fmt(data.featuredPhoto.publishedAt)}`}
                  </p>
                  <Link
                    href="/journal/photography"
                    className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] border-b border-ink pb-0.5 hover:text-vermilion hover:border-vermilion transition-colors pt-2"
                  >
                    Open Photography Archive <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </section>
          )}

          {/* Travel Diaries Preview */}
          {data.recentTravels.length > 0 && (
            <section className="px-5 md:px-10 py-16 md:py-24 border-b border-rule bg-stone/40">
              <div className="max-w-[1440px] mx-auto space-y-10">
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-forest mb-2">
                      Dispatches
                    </p>
                    <h2 className="font-sans text-3xl md:text-5xl font-medium tracking-[-0.035em]">
                      Travel <span className="font-serif italic font-normal">diaries.</span>
                    </h2>
                  </div>
                  <Link
                    href="/journal/travel"
                    className="font-mono text-[11px] uppercase tracking-[0.2em] editorial-link hover:text-vermilion"
                  >
                    All Stories →
                  </Link>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {data.recentTravels.map((t) => (
                    <Link
                      key={t.id}
                      href={`/journal/travel/${t.slug}`}
                      className="bg-sheet border border-rule-strong overflow-hidden group flex flex-col"
                    >
                      {t.coverImage && (
                        <div className="aspect-[16/10] bg-stone overflow-hidden border-b border-rule">
                          {/* eslint-disable-next-line @next/next/no-img-element -- Mixed Blob/external cover */}
                          <img
                            src={t.coverImage}
                            alt={t.title}
                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                          />
                        </div>
                      )}
                      <div className="p-6 space-y-2.5 flex-1">
                        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-forest flex items-center gap-1.5">
                          <MapPin className="w-3 h-3" /> {t.destination}
                        </p>
                        <h3 className="font-sans text-2xl font-medium tracking-[-0.02em] group-hover:text-vermilion transition-colors">
                          {t.title}
                        </h3>
                        {t.intro && (
                          <p className="font-sans text-sm text-graphite leading-relaxed line-clamp-2">
                            {t.intro}
                          </p>
                        )}
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* Recent Photographs + Albums */}
          {(data.recentPhotos.length > 0 || data.albums.length > 0) && (
            <section className="px-5 md:px-10 py-16 md:py-24 border-b border-rule">
              <div className="max-w-[1440px] mx-auto space-y-12">
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-vermilion mb-2">
                      Contact Sheet
                    </p>
                    <h2 className="font-sans text-3xl md:text-5xl font-medium tracking-[-0.035em]">
                      Recent <span className="font-serif italic font-normal">photographs.</span>
                    </h2>
                  </div>
                  <Link
                    href="/journal/photography"
                    className="font-mono text-[11px] uppercase tracking-[0.2em] editorial-link hover:text-vermilion"
                  >
                    Full Gallery →
                  </Link>
                </div>

                {data.recentPhotos.length > 0 && (
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
                    {data.recentPhotos.slice(0, 6).map((p) => (
                      <Link
                        key={p.id}
                        href="/journal/photography"
                        className="group overflow-hidden border border-rule-strong bg-sheet"
                      >
                        <div className="aspect-[4/3] overflow-hidden bg-stone">
                          {/* eslint-disable-next-line @next/next/no-img-element -- Mixed Blob/external image */}
                          <img
                            src={p.imageUrl}
                            alt={p.title}
                            loading="lazy"
                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                          />
                        </div>
                        <div className="px-3.5 py-2.5 flex items-center justify-between gap-2">
                          <span className="font-sans text-xs font-medium truncate">{p.title}</span>
                          <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-pencil shrink-0">
                            {p.category}
                          </span>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}

                {data.albums.length > 0 && (
                  <div className="pt-8 border-t border-rule space-y-6">
                    <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-graphite">
                      Curated Albums
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                      {data.albums.map((a) => (
                        <Link
                          key={a.id}
                          href={`/journal/photography/${a.slug}`}
                          className="border border-rule-strong bg-sheet p-5 flex items-center justify-between gap-4 hover:bg-ink hover:text-paper transition-colors group"
                        >
                          <div className="min-w-0">
                            <p className="font-sans text-lg font-medium truncate">{a.title}</p>
                            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-pencil group-hover:text-paper/60 mt-1">
                              {a.photoCount} {a.photoCount === 1 ? 'Photo' : 'Photos'} · {a.category}
                            </p>
                          </div>
                          <ArrowRight className="w-4 h-4 shrink-0 text-vermilion" />
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </section>
          )}

          {/* Blogs + Life Lately Split */}
          {(data.recentBlogs.length > 0 || data.recentLife.length > 0) && (
            <section className="px-5 md:px-10 py-16 md:py-24 border-b border-rule bg-stone/35">
              <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12">
                {/* Latest Blogs */}
                <div className="lg:col-span-7 space-y-8">
                  <div className="flex items-end justify-between gap-4">
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-cobalt mb-2">
                        Essays &amp; Notes
                      </p>
                      <h2 className="font-sans text-3xl md:text-4xl font-medium tracking-[-0.03em]">
                        Blogs &amp; <span className="font-serif italic font-normal">thoughts.</span>
                      </h2>
                    </div>
                    <Link
                      href="/journal/blogs"
                      className="font-mono text-[11px] uppercase tracking-[0.2em] editorial-link hover:text-cobalt"
                    >
                      All Essays →
                    </Link>
                  </div>

                  {data.recentBlogs.length === 0 ? (
                    <p className="font-serif italic text-xl text-pencil border-t border-rule pt-6">
                      First essay coming soon.
                    </p>
                  ) : (
                    <div className="divide-y divide-rule-strong border-y border-rule-strong">
                      {data.recentBlogs.map((b) => (
                        <Link
                          key={b.id}
                          href={`/journal/blogs/${b.slug}`}
                          className="block py-6 group hover:pl-2 transition-all"
                        >
                          <div className="flex flex-wrap items-center gap-3 font-mono text-[10px] uppercase tracking-[0.18em] text-pencil mb-2">
                            <span className="text-cobalt">{b.category}</span>
                            <span className="inline-flex items-center gap-1">
                              <Clock className="w-3 h-3" /> {b.readingTime} min
                            </span>
                            <span>{fmt(b.publishedAt)}</span>
                          </div>
                          <h3 className="font-serif italic text-2xl md:text-3xl text-ink group-hover:text-vermilion transition-colors">
                            {b.title}
                          </h3>
                          {b.excerpt && (
                            <p className="font-sans text-sm text-graphite mt-2 line-clamp-2">
                              {b.excerpt}
                            </p>
                          )}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>

                {/* Life Lately */}
                <div className="lg:col-span-5 space-y-8">
                  <div className="flex items-end justify-between gap-4">
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-vermilion mb-2">
                        Personal Diary
                      </p>
                      <h2 className="font-sans text-3xl md:text-4xl font-medium tracking-[-0.03em]">
                        Life <span className="font-serif italic font-normal">lately.</span>
                      </h2>
                    </div>
                    <Link
                      href="/journal/life-lately"
                      className="font-mono text-[11px] uppercase tracking-[0.2em] editorial-link hover:text-vermilion"
                    >
                      Timeline →
                    </Link>
                  </div>

                  {data.recentLife.length === 0 ? (
                    <p className="font-serif italic text-xl text-pencil border-t border-rule pt-6">
                      Everyday moments will appear here.
                    </p>
                  ) : (
                    <div className="space-y-4">
                      {data.recentLife.slice(0, 4).map((l) => (
                        <div
                          key={l.id}
                          className="bg-sheet border border-rule-strong p-4 flex gap-4"
                        >
                          {l.imageUrl && (
                            <div className="w-16 h-16 shrink-0 overflow-hidden bg-stone border border-rule">
                              {/* eslint-disable-next-line @next/next/no-img-element -- Mixed Blob/external thumb */}
                              <img
                                src={l.imageUrl}
                                alt={l.title}
                                className="w-full h-full object-cover"
                              />
                            </div>
                          )}
                          <div className="min-w-0">
                            <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-pencil flex items-center gap-1">
                              <Calendar className="w-2.5 h-2.5" />
                              {fmt(l.entryDate || l.publishedAt)}
                            </p>
                            <h3 className="font-sans text-sm font-medium text-ink mt-0.5 truncate">
                              {l.title}
                            </h3>
                            {l.caption && (
                              <p className="font-serif italic text-base text-graphite line-clamp-1">
                                {l.caption}
                              </p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </section>
          )}

          {/* YEAR IN REVIEW & PREVIOUS YEARLY ARCHIVES */}
          {data.years.length > 0 && (
            <section className="px-5 md:px-10 py-20 md:py-28 bg-ink text-paper">
              <div className="max-w-[1440px] mx-auto space-y-12">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
                  <div className="lg:col-span-7">
                    <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-vermilion mb-3">
                      Automatic Yearbook
                    </p>
                    <h2 className="font-sans text-[clamp(2.4rem,6vw,5.4rem)] font-medium leading-[0.95] tracking-[-0.04em]">
                      Year in{' '}
                      <span className="font-serif italic font-normal text-ochre">review.</span>
                    </h2>
                  </div>
                  {latestYear && (
                    <div className="lg:col-span-5 lg:text-right">
                      <Link
                        href={`/journal/${latestYear.year}/recap`}
                        className="inline-flex items-center gap-3 px-6 py-4 bg-paper text-ink font-mono text-[11px] uppercase tracking-[0.2em] hover:bg-vermilion hover:text-paper transition-colors"
                      >
                        Open {latestYear.year} Recap <ArrowRight className="w-4 h-4" />
                      </Link>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 border-t border-l border-rule-light">
                  {data.years.map((yr) => (
                    <div
                      key={yr.year}
                      className="border-r border-b border-rule-light p-6 flex flex-col justify-between gap-6 bg-ink-soft/40 hover:bg-paper/[0.06] transition-colors"
                    >
                      <div className="flex items-baseline justify-between">
                        <span className="font-sans text-5xl font-semibold tracking-[-0.04em] tabular-nums">
                          {yr.year}
                        </span>
                        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-paper/55">
                          {yr.totalEntries} {yr.totalEntries === 1 ? 'Entry' : 'Entries'}
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-3 font-mono text-[10px] uppercase tracking-[0.16em] text-paper/60">
                        <span>{yr.photos} Photos</span>
                        <span>·</span>
                        <span>{yr.travels} Travels</span>
                        <span>·</span>
                        <span>{yr.blogs} Blogs</span>
                      </div>
                      <div className="flex items-center gap-4 pt-4 border-t border-rule-light font-mono text-[10px] uppercase tracking-[0.18em]">
                        <Link
                          href={`/journal/${yr.year}`}
                          className="hover:text-vermilion transition-colors"
                        >
                          Archive →
                        </Link>
                        {yr.recapVisible && (
                          <Link
                            href={`/journal/${yr.year}/recap`}
                            className="text-ochre hover:text-paper transition-colors"
                          >
                            Recap ↗
                          </Link>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          )}
        </>
      )}
    </main>
  )
}
