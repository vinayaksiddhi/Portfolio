import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, Clock, Calendar } from 'lucide-react'
import { getJournalBlogBySlug } from '@/lib/journal-data'
import MarkdownContent from '@/components/journal/MarkdownContent'

export const revalidate = 300

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const data = await getJournalBlogBySlug(slug)
  if (!data) return { title: 'Post Not Found — The Journal' }
  return {
    title: `${data.blog.title} — The Journal`,
    description: data.blog.excerpt || `Essay by Siddhi Vinayak.`,
  }
}

export default async function JournalBlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const data = await getJournalBlogBySlug(slug)
  if (!data) notFound()

  const { blog, related } = data

  return (
    <article className="bg-paper text-ink">
      <header className="px-5 md:px-10 pt-14 pb-10 border-b border-rule">
        <div className="max-w-3xl mx-auto space-y-6">
          <Link
            href="/journal/blogs"
            className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-graphite hover:text-vermilion transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> All Blogs &amp; Thoughts
          </Link>

          <div className="flex flex-wrap items-center gap-4 font-mono text-[10px] uppercase tracking-[0.2em] text-pencil">
            <span className="text-cobalt">{blog.category}</span>
            <span className="inline-flex items-center gap-1">
              <Calendar className="w-3 h-3" />
              {new Date(blog.publishedAt).toLocaleDateString('en-IN', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3 h-3" /> {blog.readingTime} min read
            </span>
          </div>

          <h1 className="font-serif italic text-[clamp(2.4rem,5.5vw,4.5rem)] leading-[1.06] text-ink">
            {blog.title}
          </h1>

          {blog.excerpt && (
            <p className="font-sans text-lg md:text-xl leading-relaxed text-graphite">
              {blog.excerpt}
            </p>
          )}
        </div>
      </header>

      {blog.coverImage && (
        <div className="max-w-4xl mx-auto px-5 md:px-10 pt-10">
          <div className="aspect-[16/9] border border-rule-strong bg-stone overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element -- Mixed Blob/external cover */}
            <img src={blog.coverImage} alt={blog.title} className="w-full h-full object-cover" />
          </div>
        </div>
      )}

      <div className="max-w-3xl mx-auto px-5 md:px-10 py-14 md:py-20">
        <MarkdownContent content={blog.content} />

        {blog.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-12 pt-8 border-t border-rule">
            {blog.tags.map((tag, i) => (
              <span
                key={`${tag}-${i}`}
                className="font-mono text-[10px] uppercase tracking-[0.16em] px-3 py-1 border border-rule-strong bg-sheet text-graphite"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}
      </div>

      {related.length > 0 && (
        <section className="px-5 md:px-10 py-16 border-t border-rule bg-stone/40">
          <div className="max-w-5xl mx-auto space-y-6">
            <h2 className="font-mono text-[11px] uppercase tracking-[0.22em] text-graphite">
              Continue Reading
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {related.map((r) => (
                <Link
                  key={r.id}
                  href={`/journal/blogs/${r.slug}`}
                  className="bg-sheet border border-rule-strong p-5 hover:bg-ink hover:text-paper transition-colors"
                >
                  <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-cobalt">
                    {r.readingTime} min read
                  </p>
                  <h3 className="font-serif italic text-2xl mt-2 leading-snug">{r.title}</h3>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </article>
  )
}
