'use client'

import { useState, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import { Plus, Pencil, Trash2, Eye, EyeOff, X, Loader2 } from 'lucide-react'
import {
  createJournalLifeAction,
  deleteJournalLifeAction,
  toggleJournalLifePublishedAction,
  updateJournalLifeAction,
} from '@/actions/journal'
import { parseCsvOrLines } from '@/lib/validators'
import { useToast } from '../ToastProvider'
import ConfirmDialog from '../ConfirmDialog'
import ImageUploader from '../ImageUploader'

export interface AdminLifeRow {
  id: string
  title: string
  caption: string
  notes: string
  imageUrl: string | null
  galleryImages: string[]
  location: string
  city: string
  country: string
  entryDate: string | null
  publishedAt: string
  tags: string[]
  featured: boolean
  published: boolean
}

export default function LifeManager({ initialItems }: { initialItems: AdminLifeRow[] }) {
  const router = useRouter()
  const { notify } = useToast()
  const [items, setItems] = useState(initialItems)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<AdminLifeRow | null>(null)
  const [deleting, setDeleting] = useState(false)

  const [form, setForm] = useState({
    title: '',
    caption: '',
    notes: '',
    imageUrl: '',
    location: '',
    city: '',
    country: '',
    entryDate: new Date().toISOString().slice(0, 10),
    publishedAt: new Date().toISOString().slice(0, 10),
    tagsText: '',
    featured: false,
    published: true,
  })

  const openCreate = () => {
    setEditingId(null)
    setForm({
      title: '',
      caption: '',
      notes: '',
      imageUrl: '',
      location: '',
      city: '',
      country: '',
      entryDate: new Date().toISOString().slice(0, 10),
      publishedAt: new Date().toISOString().slice(0, 10),
      tagsText: '',
      featured: false,
      published: true,
    })
    setDrawerOpen(true)
  }

  const openEdit = (l: AdminLifeRow) => {
    setEditingId(l.id)
    setForm({
      title: l.title,
      caption: l.caption,
      notes: l.notes,
      imageUrl: l.imageUrl || '',
      location: l.location,
      city: l.city,
      country: l.country,
      entryDate: l.entryDate ? l.entryDate.slice(0, 10) : l.publishedAt.slice(0, 10),
      publishedAt: l.publishedAt.slice(0, 10),
      tagsText: (l.tags || []).join(', '),
      featured: l.featured,
      published: l.published,
    })
    setDrawerOpen(true)
  }

  const handleSave = async (e: FormEvent) => {
    e.preventDefault()
    setSaving(true)
    const payload = {
      title: form.title,
      caption: form.caption,
      notes: form.notes,
      imageUrl: form.imageUrl || null,
      galleryImages: [],
      location: form.location,
      city: form.city,
      country: form.country,
      entryDate: form.entryDate || null,
      publishedAt: form.publishedAt || new Date().toISOString(),
      tags: parseCsvOrLines(form.tagsText),
      featured: form.featured,
      published: form.published,
    }
    const res = editingId
      ? await updateJournalLifeAction(editingId, payload)
      : await createJournalLifeAction(payload)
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
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-vermilion mb-2">
            The Journal · Personal Diary
          </p>
          <h1 className="font-sans text-3xl md:text-4xl font-semibold tracking-[-0.03em]">
            Life Lately <span className="font-serif italic font-normal text-pencil">({items.length})</span>
          </h1>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-5 py-3 bg-ink text-paper font-mono text-[10px] uppercase tracking-[0.2em] hover:bg-vermilion"
        >
          <Plus className="w-4 h-4" /> Add Moment
        </button>
      </div>

      {items.length === 0 ? (
        <div className="border border-dashed border-rule-strong bg-sheet p-12 text-center">
          <p className="font-serif italic text-2xl mb-2">No moments logged yet.</p>
          <p className="font-sans text-sm text-graphite">Capture everyday snapshots, runs, or notes.</p>
        </div>
      ) : (
        <div className="border border-rule-strong bg-sheet divide-y divide-rule">
          {items.map((l) => (
            <div key={l.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="min-w-0 space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="font-sans text-lg font-medium truncate">{l.title}</h2>
                  <span className={`font-mono text-[9px] uppercase px-2 py-0.5 border ${l.published ? 'border-forest text-forest' : 'border-pencil text-pencil'}`}>
                    {l.published ? 'Published' : 'Draft'}
                  </span>
                </div>
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-pencil">
                  {(l.entryDate || l.publishedAt).slice(0, 10)} {l.city ? `· ${l.city}` : ''}
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={async () => {
                    const res = await toggleJournalLifePublishedAction(l.id, !l.published)
                    if (res.ok) {
                      setItems((prev) => prev.map((x) => (x.id === l.id ? { ...x, published: !l.published } : x)))
                      notify(res.message || 'Updated.')
                      router.refresh()
                    }
                  }}
                  className="p-2 border border-rule-strong hover:bg-ink hover:text-paper"
                >
                  {l.published ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
                <button
                  type="button"
                  onClick={() => openEdit(l)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 border border-rule-strong font-mono text-[10px] uppercase hover:bg-ink hover:text-paper"
                >
                  <Pencil className="w-3.5 h-3.5" /> Edit
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(l)}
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
            className="w-full max-w-xl bg-paper border-l border-rule-strong h-full overflow-y-auto flex flex-col"
          >
            <div className="sticky top-0 bg-sheet border-b border-rule px-6 py-4 flex items-center justify-between z-10">
              <h2 className="font-sans text-xl font-semibold">
                {editingId ? 'Edit Moment' : 'New Moment'}
              </h2>
              <button type="button" onClick={() => setDrawerOpen(false)} className="p-2 border border-rule-strong">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 space-y-4 flex-1">
              <input
                required
                placeholder="Title *"
                value={form.title}
                onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                className="w-full bg-sheet border border-rule-strong px-3 py-2 text-sm"
              />
              <input
                placeholder="Short caption"
                value={form.caption}
                onChange={(e) => setForm((p) => ({ ...p, caption: e.target.value }))}
                className="w-full bg-sheet border border-rule-strong px-3 py-2 text-sm"
              />
              <textarea
                rows={4}
                placeholder="Personal notes..."
                value={form.notes}
                onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))}
                className="w-full bg-sheet border border-rule-strong px-3 py-2 text-sm"
              />
              <ImageUploader
                label="Photograph (optional)"
                folder="journal-life"
                value={form.imageUrl}
                onChange={(url) => setForm((p) => ({ ...p, imageUrl: url }))}
              />
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-mono text-[9px] uppercase text-graphite mb-1">Moment Date</label>
                  <input type="date" value={form.entryDate} onChange={(e) => setForm((p) => ({ ...p, entryDate: e.target.value }))} className="w-full bg-sheet border border-rule-strong px-3 py-2 font-mono text-xs" />
                </div>
                <div>
                  <label className="block font-mono text-[9px] uppercase text-graphite mb-1">Publish Date (Year)</label>
                  <input type="date" value={form.publishedAt} onChange={(e) => setForm((p) => ({ ...p, publishedAt: e.target.value }))} className="w-full bg-sheet border border-rule-strong px-3 py-2 font-mono text-xs" />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <input placeholder="Location" value={form.location} onChange={(e) => setForm((p) => ({ ...p, location: e.target.value }))} className="bg-sheet border border-rule-strong px-3 py-2 text-sm" />
                <input placeholder="City" value={form.city} onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))} className="bg-sheet border border-rule-strong px-3 py-2 text-sm" />
                <input placeholder="Country" value={form.country} onChange={(e) => setForm((p) => ({ ...p, country: e.target.value }))} className="bg-sheet border border-rule-strong px-3 py-2 text-sm" />
              </div>
              <input placeholder="Tags (comma separated)" value={form.tagsText} onChange={(e) => setForm((p) => ({ ...p, tagsText: e.target.value }))} className="w-full bg-sheet border border-rule-strong px-3 py-2 text-sm" />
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
                Save Moment
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={`Delete "${deleteTarget?.title ?? ''}"?`}
        description="Permanently deletes this moment from Neon PostgreSQL."
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={async () => {
          if (!deleteTarget) return
          setDeleting(true)
          const res = await deleteJournalLifeAction(deleteTarget.id)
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
