'use client'

import { useState, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import { Plus, Pencil, Trash2, Eye, EyeOff, X, Loader2 } from 'lucide-react'
import {
  createJournalTravelAction,
  deleteJournalTravelAction,
  toggleJournalTravelPublishedAction,
  updateJournalTravelAction,
} from '@/actions/journal'
import { parseCsvOrLines } from '@/lib/validators'
import { slugify } from '@/lib/url'
import { useToast } from '../ToastProvider'
import ConfirmDialog from '../ConfirmDialog'
import ImageUploader from '../ImageUploader'

export interface AdminTravelRow {
  id: string
  title: string
  slug: string
  destination: string
  city: string
  country: string
  startDate: string | null
  endDate: string | null
  publishedAt: string
  coverImage: string | null
  intro: string
  story: string
  galleryImages: { url: string; caption?: string }[]
  placesVisited: string[]
  experiences: string
  observations: string
  tags: string[]
  featured: boolean
  published: boolean
}

export default function TravelsManager({ initialItems }: { initialItems: AdminTravelRow[] }) {
  const router = useRouter()
  const { notify } = useToast()
  const [items, setItems] = useState(initialItems)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<AdminTravelRow | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [newGalleryUrl, setNewGalleryUrl] = useState('')
  const [newGalleryCaption, setNewGalleryCaption] = useState('')

  const [form, setForm] = useState({
    title: '',
    slug: '',
    destination: '',
    city: '',
    country: '',
    startDate: '',
    endDate: '',
    publishedAt: new Date().toISOString().slice(0, 10),
    coverImage: '',
    intro: '',
    story: '',
    galleryImages: [] as { url: string; caption?: string }[],
    placesText: '',
    experiences: '',
    observations: '',
    tagsText: '',
    featured: false,
    published: true,
  })

  const openCreate = () => {
    setEditingId(null)
    setForm({
      title: '',
      slug: '',
      destination: '',
      city: '',
      country: '',
      startDate: '',
      endDate: '',
      publishedAt: new Date().toISOString().slice(0, 10),
      coverImage: '',
      intro: '',
      story: '',
      galleryImages: [],
      placesText: '',
      experiences: '',
      observations: '',
      tagsText: '',
      featured: false,
      published: true,
    })
    setDrawerOpen(true)
  }

  const openEdit = (t: AdminTravelRow) => {
    setEditingId(t.id)
    setForm({
      title: t.title,
      slug: t.slug,
      destination: t.destination,
      city: t.city,
      country: t.country,
      startDate: t.startDate ? t.startDate.slice(0, 10) : '',
      endDate: t.endDate ? t.endDate.slice(0, 10) : '',
      publishedAt: t.publishedAt.slice(0, 10),
      coverImage: t.coverImage || '',
      intro: t.intro,
      story: t.story,
      galleryImages: t.galleryImages || [],
      placesText: (t.placesVisited || []).join(', '),
      experiences: t.experiences,
      observations: t.observations,
      tagsText: (t.tags || []).join(', '),
      featured: t.featured,
      published: t.published,
    })
    setDrawerOpen(true)
  }

  const handleSave = async (e: FormEvent) => {
    e.preventDefault()
    setSaving(true)
    const payload = {
      title: form.title,
      slug: form.slug || slugify(form.title),
      destination: form.destination,
      city: form.city,
      country: form.country,
      startDate: form.startDate || null,
      endDate: form.endDate || null,
      publishedAt: form.publishedAt || new Date().toISOString(),
      coverImage: form.coverImage || null,
      intro: form.intro,
      story: form.story,
      galleryImages: form.galleryImages,
      placesVisited: parseCsvOrLines(form.placesText),
      experiences: form.experiences,
      observations: form.observations,
      tags: parseCsvOrLines(form.tagsText),
      featured: form.featured,
      published: form.published,
    }
    const res = editingId
      ? await updateJournalTravelAction(editingId, payload)
      : await createJournalTravelAction(payload)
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
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-forest mb-2">
            The Journal · Dispatches
          </p>
          <h1 className="font-sans text-3xl md:text-4xl font-semibold tracking-[-0.03em]">
            Travel Diaries <span className="font-serif italic font-normal text-pencil">({items.length})</span>
          </h1>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-5 py-3 bg-ink text-paper font-mono text-[10px] uppercase tracking-[0.2em] hover:bg-vermilion"
        >
          <Plus className="w-4 h-4" /> New Travel Story
        </button>
      </div>

      {items.length === 0 ? (
        <div className="border border-dashed border-rule-strong bg-sheet p-12 text-center">
          <p className="font-serif italic text-2xl mb-2">No travel diaries yet.</p>
          <p className="font-sans text-sm text-graphite">Document your first trip and destinations.</p>
        </div>
      ) : (
        <div className="border border-rule-strong bg-sheet divide-y divide-rule">
          {items.map((t) => (
            <div key={t.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="min-w-0 space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="font-sans text-lg font-medium truncate">{t.title}</h2>
                  <span className={`font-mono text-[9px] uppercase px-2 py-0.5 border ${t.published ? 'border-forest text-forest' : 'border-pencil text-pencil'}`}>
                    {t.published ? 'Published' : 'Draft'}
                  </span>
                </div>
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-pencil">
                  {t.destination} · {t.publishedAt.slice(0, 4)} · /journal/travel/{t.slug}
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={async () => {
                    const res = await toggleJournalTravelPublishedAction(t.id, !t.published)
                    if (res.ok) {
                      setItems((prev) => prev.map((x) => (x.id === t.id ? { ...x, published: !t.published } : x)))
                      notify(res.message || 'Updated.')
                      router.refresh()
                    }
                  }}
                  className="p-2 border border-rule-strong hover:bg-ink hover:text-paper"
                >
                  {t.published ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
                <button
                  type="button"
                  onClick={() => openEdit(t)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 border border-rule-strong font-mono text-[10px] uppercase hover:bg-ink hover:text-paper"
                >
                  <Pencil className="w-3.5 h-3.5" /> Edit
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(t)}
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
            className="w-full max-w-2xl bg-paper border-l border-rule-strong h-full overflow-y-auto flex flex-col"
          >
            <div className="sticky top-0 bg-sheet border-b border-rule px-6 py-4 flex items-center justify-between z-10">
              <h2 className="font-sans text-xl font-semibold">
                {editingId ? 'Edit Travel Diary' : 'New Travel Diary'}
              </h2>
              <button type="button" onClick={() => setDrawerOpen(false)} className="p-2 border border-rule-strong">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 space-y-4 flex-1">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  required
                  placeholder="Story Title *"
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
                  placeholder="slug *"
                  value={form.slug}
                  onChange={(e) => setForm((p) => ({ ...p, slug: slugify(e.target.value) }))}
                  className="bg-sheet border border-rule-strong px-3 py-2 font-mono text-xs"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  required
                  placeholder="Destination *"
                  value={form.destination}
                  onChange={(e) => setForm((p) => ({ ...p, destination: e.target.value }))}
                  className="bg-sheet border border-rule-strong px-3 py-2 text-sm"
                />
                <input
                  placeholder="City"
                  value={form.city}
                  onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))}
                  className="bg-sheet border border-rule-strong px-3 py-2 text-sm"
                />
                <input
                  placeholder="Country"
                  value={form.country}
                  onChange={(e) => setForm((p) => ({ ...p, country: e.target.value }))}
                  className="bg-sheet border border-rule-strong px-3 py-2 text-sm"
                />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-mono text-[9px] uppercase text-graphite mb-1">Start Date</label>
                  <input type="date" value={form.startDate} onChange={(e) => setForm((p) => ({ ...p, startDate: e.target.value }))} className="w-full bg-sheet border border-rule-strong px-2 py-2 font-mono text-xs" />
                </div>
                <div>
                  <label className="block font-mono text-[9px] uppercase text-graphite mb-1">End Date</label>
                  <input type="date" value={form.endDate} onChange={(e) => setForm((p) => ({ ...p, endDate: e.target.value }))} className="w-full bg-sheet border border-rule-strong px-2 py-2 font-mono text-xs" />
                </div>
                <div>
                  <label className="block font-mono text-[9px] uppercase text-graphite mb-1">Publish Date</label>
                  <input type="date" value={form.publishedAt} onChange={(e) => setForm((p) => ({ ...p, publishedAt: e.target.value }))} className="w-full bg-sheet border border-rule-strong px-2 py-2 font-mono text-xs" />
                </div>
              </div>
              <ImageUploader
                label="Cover Photograph"
                folder="journal-travel"
                value={form.coverImage}
                onChange={(url) => setForm((p) => ({ ...p, coverImage: url }))}
              />
              <textarea
                rows={2}
                placeholder="Editorial Introduction"
                value={form.intro}
                onChange={(e) => setForm((p) => ({ ...p, intro: e.target.value }))}
                className="w-full bg-sheet border border-rule-strong px-3 py-2 text-sm"
              />
              <textarea
                rows={8}
                placeholder="Detailed Travel Story (Markdown supported: ## headings, > quotes, - lists, ![alt](url))"
                value={form.story}
                onChange={(e) => setForm((p) => ({ ...p, story: e.target.value }))}
                className="w-full bg-sheet border border-rule-strong px-3 py-2 font-mono text-xs"
              />
              <input
                placeholder="Places visited (comma separated)"
                value={form.placesText}
                onChange={(e) => setForm((p) => ({ ...p, placesText: e.target.value }))}
                className="w-full bg-sheet border border-rule-strong px-3 py-2 text-sm"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <textarea rows={3} placeholder="Personal experiences" value={form.experiences} onChange={(e) => setForm((p) => ({ ...p, experiences: e.target.value }))} className="bg-sheet border border-rule-strong px-3 py-2 text-sm" />
                <textarea rows={3} placeholder="Travel observations" value={form.observations} onChange={(e) => setForm((p) => ({ ...p, observations: e.target.value }))} className="bg-sheet border border-rule-strong px-3 py-2 text-sm" />
              </div>

              {/* Trip Gallery */}
              <div className="border border-rule p-4 bg-stone/30 space-y-3">
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-graphite">
                  Trip Gallery ({form.galleryImages.length})
                </p>
                {form.galleryImages.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    {form.galleryImages.map((g, i) => (
                      <div key={`${g.url}-${i}`} className="relative border border-rule-strong bg-sheet">
                        {/* eslint-disable-next-line @next/next/no-img-element -- Mixed Blob/external gallery */}
                        <img src={g.url} alt="" className="w-full aspect-[4/3] object-cover" />
                        <button
                          type="button"
                          onClick={() =>
                            setForm((p) => ({
                              ...p,
                              galleryImages: p.galleryImages.filter((_, idx) => idx !== i),
                            }))
                          }
                          className="absolute top-1 right-1 p-1 bg-vermilion text-paper"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
                <input
                  placeholder="Optional caption for next gallery photo"
                  value={newGalleryCaption}
                  onChange={(e) => setNewGalleryCaption(e.target.value)}
                  className="w-full bg-sheet border border-rule-strong px-3 py-1.5 text-xs"
                />
                <ImageUploader
                  label="Add Photo to Gallery"
                  folder="journal-travel"
                  value={newGalleryUrl}
                  onChange={(url) => {
                    if (!url) return
                    setForm((p) => ({
                      ...p,
                      galleryImages: [...p.galleryImages, { url, caption: newGalleryCaption }],
                    }))
                    setNewGalleryUrl('')
                    setNewGalleryCaption('')
                  }}
                />
              </div>

              <input
                placeholder="Tags (comma separated)"
                value={form.tagsText}
                onChange={(e) => setForm((p) => ({ ...p, tagsText: e.target.value }))}
                className="w-full bg-sheet border border-rule-strong px-3 py-2 text-sm"
              />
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
                Save Travel Diary
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={`Delete "${deleteTarget?.title ?? ''}"?`}
        description="Deletes this travel story and any exclusive Blob assets."
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={async () => {
          if (!deleteTarget) return
          setDeleting(true)
          const res = await deleteJournalTravelAction(deleteTarget.id)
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
