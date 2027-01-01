'use client'

import { useState, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import { Plus, Pencil, Trash2, Eye, EyeOff, X, Loader2 } from 'lucide-react'
import {
  createJournalBlogAction,
  deleteJournalBlogAction,
  toggleJournalBlogPublishedAction,
  updateJournalBlogAction,
} from '@/actions/journal'
import { parseCsvOrLines } from '@/lib/validators'
import { slugify } from '@/lib/url'
import MarkdownContent from '@/components/journal/MarkdownContent'
import { useToast } from '../ToastProvider'
import ConfirmDialog from '../ConfirmDialog'
import ImageUploader from '../ImageUploader'

export interface AdminBlogRow {
  id: string
  title: string
  slug: string
  coverImage: string | null
  excerpt: string
  content: string
  category: string
  tags: string[]
  publishedAt: string
  readingTime: number
  featured: boolean
  published: boolean
}

export default function BlogsManager({ initialItems }: { initialItems: AdminBlogRow[] }) {
  const router = useRouter()
  const { notify } = useToast()
  const [items, setItems] = useState(initialItems)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [previewMode, setPreviewMode] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<AdminBlogRow | null>(null)
  const [deleting, setDeleting] = useState(false)

  const [form, setForm] = useState({
    title: '',
    slug: '',
    coverImage: '',
    excerpt: '',
    content: '',
    category: 'Thoughts',
    tagsText: '',
    publishedAt: new Date().toISOString().slice(0, 10),
    featured: false,
    published: true,
  })

  const openCreate = () => {
    setEditingId(null)
    setPreviewMode(false)
    setForm({
      title: '',
      slug: '',
      coverImage: '',
      excerpt: '',
      content: '',
      category: 'Thoughts',
      tagsText: '',
      publishedAt: new Date().toISOString().slice(0, 10),
      featured: false,
      published: true,
    })
    setDrawerOpen(true)
  }

  const openEdit = (b: AdminBlogRow) => {
    setEditingId(b.id)
    setPreviewMode(false)
    setForm({
      title: b.title,
      slug: b.slug,
      coverImage: b.coverImage || '',
      excerpt: b.excerpt,
      content: b.content,
      category: b.category,
      tagsText: (b.tags || []).join(', '),
      publishedAt: b.publishedAt.slice(0, 10),
      featured: b.featured,
      published: b.published,
    })
    setDrawerOpen(true)
  }

  const handleSave = async (e: FormEvent) => {
    e.preventDefault()
    setSaving(true)
    const payload = {
      title: form.title,
      slug: form.slug || slugify(form.title),
      coverImage: form.coverImage || null,
      excerpt: form.excerpt,
      content: form.content,
      category: form.category,
      tags: parseCsvOrLines(form.tagsText),
      publishedAt: form.publishedAt || new Date().toISOString(),
      featured: form.featured,
      published: form.published,
    }
    const res = editingId
      ? await updateJournalBlogAction(editingId, payload)
      : await createJournalBlogAction(payload)
    setSaving(false)
    if (!res.ok) {
      notify(res.error || 'Failed to save.', 'error')
      return
    }
    notify(res.message || 'Saved.')
    setDrawerOpen(false)
    router.refresh()
    window.location.reload()
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-rule-strong">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-cobalt mb-2">
            The Journal · Writing
          </p>
          <h1 className="font-sans text-3xl md:text-4xl font-semibold tracking-[-0.03em]">
            Blogs &amp; Thoughts <span className="font-serif italic font-normal text-pencil">({items.length})</span>
          </h1>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-5 py-3 bg-ink text-paper font-mono text-[10px] uppercase tracking-[0.2em] hover:bg-vermilion"
        >
          <Plus className="w-4 h-4" /> Write Post
        </button>
      </div>

      {items.length === 0 ? (
        <div className="border border-dashed border-rule-strong bg-sheet p-12 text-center">
          <p className="font-serif italic text-2xl mb-2">No essays yet.</p>
          <p className="font-sans text-sm text-graphite">Write in Markdown with instant editorial preview.</p>
        </div>
      ) : (
        <div className="border border-rule-strong bg-sheet divide-y divide-rule">
          {items.map((b) => (
            <div key={b.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="min-w-0 space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="font-sans text-lg font-medium truncate">{b.title}</h2>
                  <span className={`font-mono text-[9px] uppercase px-2 py-0.5 border ${b.published ? 'border-forest text-forest' : 'border-pencil text-pencil'}`}>
                    {b.published ? 'Published' : 'Draft'}
                  </span>
                </div>
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-pencil">
                  {b.category} · {b.readingTime} min · {b.publishedAt.slice(0, 10)} · /journal/blogs/{b.slug}
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={async () => {
                    const res = await toggleJournalBlogPublishedAction(b.id, !b.published)
                    if (res.ok) {
                      setItems((prev) => prev.map((x) => (x.id === b.id ? { ...x, published: !b.published } : x)))
                      notify(res.message || 'Updated.')
                      router.refresh()
                    }
                  }}
                  className="p-2 border border-rule-strong hover:bg-ink hover:text-paper"
                >
                  {b.published ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
                <button
                  type="button"
                  onClick={() => openEdit(b)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 border border-rule-strong font-mono text-[10px] uppercase hover:bg-ink hover:text-paper"
                >
                  <Pencil className="w-3.5 h-3.5" /> Edit
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(b)}
                  className="p-2 border border-rule-strong text-vermilion hover:bg-vermilion hover:text-paper"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {drawerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[240] bg-ink/60 flex justify-end"
          onClick={() => !saving && setDrawerOpen(false)}
        >
          <form
            onSubmit={handleSave}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-3xl bg-paper border-l border-rule-strong h-full overflow-y-auto flex flex-col"
          >
            <div className="sticky top-0 bg-sheet border-b border-rule px-6 py-4 flex items-center justify-between z-10">
              <h2 className="font-sans text-xl font-semibold">
                {editingId ? 'Edit Post' : 'New Blog Post'}
              </h2>
              <button type="button" onClick={() => setDrawerOpen(false)} className="p-2 border border-rule-strong">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 space-y-4 flex-1">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  required
                  placeholder="Article title *"
                  value={form.title}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      title: e.target.value,
                      slug: editingId ? p.slug : slugify(e.target.value),
                    }))
                  }
                  className="bg-sheet border border-rule-strong px-3 py-2 text-sm"
                />
                <input
                  required
                  placeholder="article-slug *"
                  value={form.slug}
                  onChange={(e) => setForm((p) => ({ ...p, slug: slugify(e.target.value) }))}
                  className="bg-sheet border border-rule-strong px-3 py-2 font-mono text-xs"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  placeholder="Category"
                  value={form.category}
                  onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                  className="bg-sheet border border-rule-strong px-3 py-2 text-sm"
                />
                <input
                  type="date"
                  value={form.publishedAt}
                  onChange={(e) => setForm((p) => ({ ...p, publishedAt: e.target.value }))}
                  className="bg-sheet border border-rule-strong px-3 py-2 font-mono text-xs"
                />
                <input
                  placeholder="Tags (comma separated)"
                  value={form.tagsText}
                  onChange={(e) => setForm((p) => ({ ...p, tagsText: e.target.value }))}
                  className="bg-sheet border border-rule-strong px-3 py-2 text-sm"
                />
              </div>
              <ImageUploader
                label="Cover Image"
                folder="journal-blogs"
                value={form.coverImage}
                onChange={(url) => setForm((p) => ({ ...p, coverImage: url }))}
              />
              <textarea
                rows={2}
                placeholder="Short excerpt / summary"
                value={form.excerpt}
                onChange={(e) => setForm((p) => ({ ...p, excerpt: e.target.value }))}
                className="w-full bg-sheet border border-rule-strong px-3 py-2 text-sm"
              />

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-graphite">
                    Markdown Content (reading time calculated automatically)
                  </span>
                  <div className="flex border border-rule-strong">
                    <button
                      type="button"
                      onClick={() => setPreviewMode(false)}
                      className={`px-3 py-1 font-mono text-[9px] uppercase ${!previewMode ? 'bg-ink text-paper' : 'bg-sheet text-graphite'}`}
                    >
                      Write
                    </button>
                    <button
                      type="button"
                      onClick={() => setPreviewMode(true)}
                      className={`px-3 py-1 font-mono text-[9px] uppercase ${previewMode ? 'bg-ink text-paper' : 'bg-sheet text-graphite'}`}
                    >
                      Preview
                    </button>
                  </div>
                </div>
                {previewMode ? (
                  <div className="min-h-[260px] bg-sheet border border-rule-strong p-6">
                    {form.content ? (
                      <MarkdownContent content={form.content} />
                    ) : (
                      <p className="font-serif italic text-pencil">Nothing to preview yet.</p>
                    )}
                  </div>
                ) : (
                  <textarea
                    required
                    rows={12}
                    placeholder={'# Heading\n\nWrite your thoughts here...\n\n> Pull quote\n\n- Bullet item'}
                    value={form.content}
                    onChange={(e) => setForm((p) => ({ ...p, content: e.target.value }))}
                    className="w-full bg-sheet border border-rule-strong px-3.5 py-3 font-mono text-xs leading-relaxed"
                  />
                )}
              </div>

              <div className="flex gap-6">
                <label className="inline-flex items-center gap-2 font-mono text-[10px] uppercase">
                  <input type="checkbox" checked={form.published} onChange={(e) => setForm((p) => ({ ...p, published: e.target.checked }))} className="w-4 h-4 accent-[#d13b22]" />
                  Published
                </label>
                <label className="inline-flex items-center gap-2 font-mono text-[10px] uppercase">
                  <input type="checkbox" checked={form.featured} onChange={(e) => setForm((p) => ({ ...p, featured: e.target.checked }))} className="w-4 h-4 accent-[#d9b24c]" />
                  Featured
                </label>
              </div>
            </div>
            <div className="sticky bottom-0 bg-sheet border-t border-rule px-6 py-4 flex justify-end gap-3">
              <button type="button" onClick={() => setDrawerOpen(false)} className="px-4 py-2 border border-rule-strong font-mono text-[10px] uppercase">Cancel</button>
              <button type="submit" disabled={saving} className="px-5 py-2 bg-ink text-paper font-mono text-[10px] uppercase hover:bg-vermilion inline-flex items-center gap-2">
                {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                Save Post
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={`Delete "${deleteTarget?.title ?? ''}"?`}
        description="Permanently removes this article from Neon PostgreSQL."
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={async () => {
          if (!deleteTarget) return
          setDeleting(true)
          const res = await deleteJournalBlogAction(deleteTarget.id)
          setDeleting(false)
          if (res.ok) {
            setItems((prev) => prev.filter((x) => x.id !== deleteTarget.id))
            setDeleteTarget(null)
            notify(res.message || 'Deleted.')
            router.refresh()
          } else {
            notify(res.error || 'Failed.', 'error')
          }
        }}
      />
    </div>
  )
}
