import Link from 'next/link'
import { Clock } from 'lucide-react'
import { getPublishedJournalBundle } from '@/lib/journal-data'

export const revalidate = 300

export const metadata = {
  title: 'Blogs & Thoughts — The Journal',
  description: 'Personal essays, reflections, and writing by Siddhi Vinayak.',
}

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

export default async function JournalBlogsPage() {
  const { blogs } = await getPublishedJournalBundle()

  return (
    <main className="px-5 md:px-10 py-14 md:py-20">
      <div className="max-w-5xl mx-auto space-y-14">
        <header className="pb-10 border-b border-rule-strong flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-cobalt mb-3">
              The Journal · Blogs &amp; Thoughts
            </p>
            <h1 className="font-sans text-[clamp(2.8rem,7vw,5.6rem)] font-medium leading-[0.92] tracking-[-0.04em]">
              Notes &amp; <span className="font-serif italic font-normal text-cobalt">essays.</span>
            </h1>
          </div>
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-pencil">
            {blogs.length} {blogs.length === 1 ? 'Article' : 'Articles'}
          </p>
        </header>

        {blogs.length === 0 ? (
          <div className="border border-dashed border-rule-strong bg-sheet p-14 text-center">
            <p className="font-serif italic text-3xl text-ink mb-2">No articles published yet.</p>
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-pencil">
              Write your first essay inside /admin/journal/blogs.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-rule-strong border-y border-rule-strong">
            {blogs.map((b) => (
              <Link
                key={b.id}
                href={`/journal/blogs/${b.slug}`}
                className="py-9 grid grid-cols-1 md:grid-cols-12 gap-6 items-start group hover:bg-sheet/70 px-2 md:px-4 transition-colors"
              >
                <div className="md:col-span-3 space-y-1 font-mono text-[10px] uppercase tracking-[0.18em] text-pencil pt-1">
                  <p className="text-cobalt">{b.category}</p>
                  <p>{fmt(b.publishedAt)}</p>
                  <p className="inline-flex items-center gap-1">
                    <Clock className="w-3 h-3" /> {b.readingTime} min read
                  </p>
                </div>
                <div className="md:col-span-9 space-y-2.5">
                  <h2 className="font-serif italic text-3xl md:text-4xl leading-tight text-ink group-hover:text-vermilion transition-colors">
                    {b.title}
                  </h2>
                  {b.excerpt && (
                    <p className="font-sans text-base text-graphite leading-relaxed">{b.excerpt}</p>
                  )}
                  {b.tags.length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-2">
                      {b.tags.map((tag, i) => (
                        <span
                          key={`${tag}-${i}`}
                          className="font-mono text-[9px] uppercase tracking-[0.16em] px-2 py-0.5 border border-rule-strong text-graphite"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </main>
  )
}
