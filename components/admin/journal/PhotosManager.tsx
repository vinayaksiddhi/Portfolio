'use client'

import { useRef, useState, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import {
  Plus,
  Upload,
  Pencil,
  Trash2,
  Eye,
  EyeOff,
  ArrowUp,
  ArrowDown,
  X,
  Loader2,
  Star,
} from 'lucide-react'
import {
  bulkCreateJournalPhotosAction,
  bulkSetJournalPhotosPublishedAction,
  createJournalPhotoAction,
  deleteJournalPhotoAction,
  reorderJournalPhotosAction,
  toggleJournalPhotoPublishedAction,
  updateJournalPhotoAction,
} from '@/actions/journal'
import { parseCsvOrLines } from '@/lib/validators'
import { IMAGE_FILE_INPUT_ACCEPT } from '@/lib/upload-config'
import { uploadImageToBlob } from '@/lib/upload-client'
import { useToast } from '../ToastProvider'
import ConfirmDialog from '../ConfirmDialog'
import ImageUploader from '../ImageUploader'

export interface AdminPhotoRow {
  id: string
  title: string
  caption: string
  description: string
  imageUrl: string
  aspectRatio: string
  location: string
  city: string
  country: string
  capturedAt: string | null
  publishedAt: string
  category: string
  tags: string[]
  featured: boolean
  displayOrder: number
  published: boolean
}

function toDateInput(iso: string | null) {
  if (!iso) return ''
  return iso.slice(0, 10)
}

export default function PhotosManager({ initialItems }: { initialItems: AdminPhotoRow[] }) {
  const router = useRouter()
  const { notify } = useToast()
  const bulkInputRef = useRef<HTMLInputElement>(null)
  const [items, setItems] = useState(initialItems)
  const [bulkProgress, setBulkProgress] = useState<{ done: number; total: number } | null>(null)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<AdminPhotoRow | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [bulkPublishing, setBulkPublishing] = useState(false)

  const draftIds = items.filter((p) => !p.published).map((p) => p.id)

  const [form, setForm] = useState({
    title: '',
    caption: '',
    description: '',
    imageUrl: '',
    aspectRatio: 'landscape',
    location: '',
    city: '',
    country: '',
    capturedAt: '',
    publishedAt: new Date().toISOString().slice(0, 10),
    category: 'Street',
    tagsText: '',
    featured: false,
    published: true,
    displayOrder: initialItems.length,
  })

  const openCreate = () => {
    setEditingId(null)
    setForm({
      title: '',
      caption: '',
      description: '',
      imageUrl: '',
      aspectRatio: 'landscape',
      location: '',
      city: '',
      country: '',
      capturedAt: '',
      publishedAt: new Date().toISOString().slice(0, 10),
      category: 'Street',
      tagsText: '',
      featured: false,
      published: true,
      displayOrder: items.length,
    })
    setDrawerOpen(true)
  }

  const openEdit = (p: AdminPhotoRow) => {
    setEditingId(p.id)
    setForm({
      title: p.title,
      caption: p.caption,
      description: p.description,
      imageUrl: p.imageUrl,
      aspectRatio: p.aspectRatio,
      location: p.location,
      city: p.city,
      country: p.country,
      capturedAt: toDateInput(p.capturedAt),
      publishedAt: toDateInput(p.publishedAt) || new Date().toISOString().slice(0, 10),
      category: p.category,
      tagsText: (p.tags || []).join(', '),
      featured: p.featured,
      published: p.published,
      displayOrder: p.displayOrder,
    })
    setDrawerOpen(true)
  }

  const handleBulkUpload = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return
    const files = Array.from(fileList)
    setBulkProgress({ done: 0, total: files.length })

    const uploadedPayloads: Record<string, unknown>[] = []
    let failed = 0
    let lastError = ''

    for (let i = 0; i < files.length; i++) {
      const file = files[i]
      try {
        const result = await uploadImageToBlob(file, 'journal-photos')
        const cleanTitle = file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').trim() || 'Untitled Frame'
        uploadedPayloads.push({
          title: cleanTitle,
          caption: '',
          description: '',
          imageUrl: result.url,
          aspectRatio: 'landscape',
          location: '',
          city: '',
          country: '',
          capturedAt: null,
          publishedAt: new Date().toISOString(),
          category: 'Journal',
          tags: [],
          featured: false,
          displayOrder: items.length + i,
          published: false, // Save bulk uploads as Drafts so metadata can be reviewed before publishing
        })
      } catch (err) {
        failed++
        lastError = err instanceof Error ? err.message : 'Upload failed.'
        console.error(`Bulk upload failed for ${file.name}:`, err)
      } finally {
        setBulkProgress({ done: i + 1, total: files.length })
      }
    }

    if (uploadedPayloads.length > 0) {
      const res = await bulkCreateJournalPhotosAction(uploadedPayloads)
      if (res.ok) {
        notify(
          `${uploadedPayloads.length} uploaded as Drafts${failed ? ` (${failed} failed: ${lastError})` : ''}.`
        )
        router.refresh()
        window.location.reload()
      } else {
        notify(res.error || 'Could not save uploaded photos.', 'error')
      }
    } else {
      notify(lastError || 'All uploads failed. Check file size/type and Blob settings.', 'error')
    }
    setBulkProgress(null)
    if (bulkInputRef.current) bulkInputRef.current.value = ''
  }

  const handleSave = async (e: FormEvent) => {
    e.preventDefault()
    setSaving(true)
    const payload = {
      ...form,
      tags: parseCsvOrLines(form.tagsText),
      capturedAt: form.capturedAt || null,
      publishedAt: form.publishedAt || new Date().toISOString(),
    }
    const res = editingId
      ? await updateJournalPhotoAction(editingId, payload)
      : await createJournalPhotoAction(payload)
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

  const handleTogglePub = async (p: AdminPhotoRow) => {
    const res = await toggleJournalPhotoPublishedAction(p.id, !p.published)
    if (!res.ok) {
      notify(res.error || 'Failed.', 'error')
      return
    }
    setItems((prev) => prev.map((x) => (x.id === p.id ? { ...x, published: !p.published } : x)))
    notify(res.message || 'Updated.')
    router.refresh()
  }

  const handlePublishAllDrafts = async () => {
    if (draftIds.length === 0) return
    setBulkPublishing(true)
    const res = await bulkSetJournalPhotosPublishedAction(draftIds, true)
    setBulkPublishing(false)
    if (!res.ok) {
      notify(res.error || 'Failed to publish drafts.', 'error')
      return
    }
    const idSet = new Set(draftIds)
    setItems((prev) => prev.map((x) => (idSet.has(x.id) ? { ...x, published: true } : x)))
    notify(res.message || 'All draft photos published.')
    router.refresh()
  }

  const handleMove = async (idx: number, delta: number) => {
    const target = idx + delta
    if (target < 0 || target >= items.length) return
    const next = [...items]
    const [moved] = next.splice(idx, 1)
    next.splice(target, 0, moved)
    setItems(next)
    const res = await reorderJournalPhotosAction(next.map((p) => p.id))
    if (!res.ok) {
      notify(res.error || 'Reorder failed.', 'error')
      setItems(items)
      return
    }
    notify(res.message || 'Reordered.')
    router.refresh()
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    const res = await deleteJournalPhotoAction(deleteTarget.id)
    setDeleting(false)
    if (!res.ok) {
      notify(res.error || 'Delete failed.', 'error')
      return
    }
    setItems((prev) => prev.filter((x) => x.id !== deleteTarget.id))
    setDeleteTarget(null)
    notify(res.message || 'Deleted.')
    router.refresh()
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-rule-strong">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-vermilion mb-2">
            The Journal · Photography
          </p>
          <h1 className="font-sans text-3xl md:text-4xl font-semibold tracking-[-0.03em]">
            Photographs <span className="font-serif italic font-normal text-pencil">({items.length})</span>
          </h1>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <input
            ref={bulkInputRef}
            type="file"
            multiple
            accept={IMAGE_FILE_INPUT_ACCEPT}
            className="hidden"
            onChange={(e) => void handleBulkUpload(e.target.files)}
          />
          <button
            type="button"
            disabled={Boolean(bulkProgress)}
            onClick={() => bulkInputRef.current?.click()}
            className="inline-flex items-center gap-2 px-4 py-3 border border-rule-strong bg-sheet font-mono text-[10px] uppercase tracking-[0.18em] hover:bg-stone disabled:opacity-60"
          >
            {bulkProgress ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
            {bulkProgress ? `Uploading ${bulkProgress.done}/${bulkProgress.total}` : 'Bulk Upload'}
          </button>
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-2 px-5 py-3 bg-ink text-paper font-mono text-[10px] uppercase tracking-[0.2em] hover:bg-vermilion transition-colors"
          >
            <Plus className="w-4 h-4" /> Add Photo
          </button>
        </div>
      </div>

      {draftIds.length > 0 && (
        <div className="border border-ochre bg-ochre/15 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="font-sans text-xs text-ink">
            <strong>{draftIds.length}</strong> draft {draftIds.length === 1 ? 'photo is' : 'photos are'} hidden from the public Photography page and albums until published.
          </p>
          <button
            type="button"
            disabled={bulkPublishing}
            onClick={() => void handlePublishAllDrafts()}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-forest text-paper font-mono text-[10px] uppercase tracking-[0.16em] hover:bg-ink transition-colors disabled:opacity-60 shrink-0"
          >
            {bulkPublishing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Eye className="w-3.5 h-3.5" />}
            Publish All Drafts ({draftIds.length})
          </button>
        </div>
      )}

      {items.length === 0 ? (
        <div className="border border-dashed border-rule-strong bg-sheet p-12 text-center">
          <p className="font-serif italic text-2xl mb-2">No photographs uploaded yet.</p>
          <p className="font-sans text-sm text-graphite">
            Use Bulk Upload to add multiple frames as drafts, or Add Photo for a single detailed entry.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {items.map((p, idx) => (
            <div key={p.id} className="bg-sheet border border-rule-strong flex flex-col overflow-hidden">
              <div className="aspect-[4/3] bg-stone border-b border-rule overflow-hidden relative">
                {/* eslint-disable-next-line @next/next/no-img-element -- Mixed Blob/external preview */}
                <img src={p.imageUrl} alt={p.title} className="w-full h-full object-cover" />
                <div className="absolute top-2.5 left-2.5 flex gap-1.5">
                  <span
                    className={`font-mono text-[9px] uppercase tracking-[0.16em] px-2 py-0.5 border ${
                      p.published ? 'bg-forest text-paper border-forest' : 'bg-ink text-paper border-ink'
                    }`}
                  >
                    {p.published ? 'Live' : 'Draft'}
                  </span>
                  {p.featured && (
                    <span className="font-mono text-[9px] uppercase px-1.5 py-0.5 bg-ochre text-ink inline-flex items-center gap-1">
                      <Star className="w-2.5 h-2.5" />
                    </span>
                  )}
                </div>
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div>
                  <h2 className="font-sans text-sm font-medium truncate">{p.title}</h2>
                  <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-pencil mt-0.5 truncate">
                    {p.category} · {p.publishedAt.slice(0, 4)}
                    {p.city ? ` · ${p.city}` : ''}
                  </p>
                </div>
                <div className="flex items-center gap-1.5 pt-2 border-t border-rule">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => void handleMove(idx, -1)}
                    className="p-1.5 border border-rule-strong disabled:opacity-30 hover:bg-ink hover:text-paper"
                  >
                    <ArrowUp className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === items.length - 1}
                    onClick={() => void handleMove(idx, 1)}
                    className="p-1.5 border border-rule-strong disabled:opacity-30 hover:bg-ink hover:text-paper"
                  >
                    <ArrowDown className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleTogglePub(p)}
                    className={`inline-flex items-center gap-1 px-2.5 py-1.5 border font-mono text-[9px] uppercase tracking-[0.14em] transition-colors ${
                      p.published
                        ? 'border-rule-strong text-graphite hover:bg-ink hover:text-paper'
                        : 'border-forest bg-forest text-paper hover:bg-ink hover:border-ink'
                    }`}
                    title={p.published ? 'Move to Draft' : 'Publish Photo'}
                  >
                    {p.published ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                    {p.published ? 'Unpublish' : 'Publish'}
                  </button>
                  <button
                    type="button"
                    onClick={() => openEdit(p)}
                    className="ml-auto inline-flex items-center gap-1 px-2.5 py-1.5 border border-rule-strong font-mono text-[9px] uppercase tracking-[0.14em] hover:bg-ink hover:text-paper"
                  >
                    <Pencil className="w-3 h-3" /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(p)}
                    className="p-1.5 border border-rule-strong text-vermilion hover:bg-vermilion hover:text-paper"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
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
                {editingId ? 'Edit Photograph' : 'Add Photograph'}
              </h2>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="p-2 border border-rule-strong hover:bg-ink hover:text-paper"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 space-y-4 flex-1">
              <ImageUploader
                label="Photograph *"
                folder="journal-photos"
                value={form.imageUrl}
                onChange={(url) => setForm((p) => ({ ...p, imageUrl: url }))}
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-[0.18em] text-graphite mb-1">
                    Title *
                  </label>
                  <input
                    required
                    value={form.title}
                    onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                    className="w-full bg-sheet border border-rule-strong px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-[0.18em] text-graphite mb-1">
                    Category
                  </label>
                  <input
                    value={form.category}
                    onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                    className="w-full bg-sheet border border-rule-strong px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block font-mono text-[10px] uppercase tracking-[0.18em] text-graphite mb-1">
                  Caption
                </label>
                <input
                  value={form.caption}
                  onChange={(e) => setForm((p) => ({ ...p, caption: e.target.value }))}
                  className="w-full bg-sheet border border-rule-strong px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block font-mono text-[10px] uppercase tracking-[0.18em] text-graphite mb-1">
                  Description / Notes
                </label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                  className="w-full bg-sheet border border-rule-strong px-3 py-2 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-[0.18em] text-graphite mb-1">
                    Aspect Ratio
                  </label>
                  <select
                    value={form.aspectRatio}
                    onChange={(e) => setForm((p) => ({ ...p, aspectRatio: e.target.value }))}
                    className="w-full bg-sheet border border-rule-strong px-3 py-2 text-sm"
                  >
                    <option value="landscape">Landscape (4:3)</option>
                    <option value="portrait">Portrait (3:4)</option>
                    <option value="square">Square (1:1)</option>
                    <option value="wide">Wide (16:9)</option>
                  </select>
                </div>
                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-[0.18em] text-graphite mb-1">
                    Captured Date
                  </label>
                  <input
                    type="date"
                    value={form.capturedAt}
                    onChange={(e) => setForm((p) => ({ ...p, capturedAt: e.target.value }))}
                    className="w-full bg-sheet border border-rule-strong px-3 py-2 font-mono text-xs"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-[0.18em] text-graphite mb-1">
                    Publish Date (Year)
                  </label>
                  <input
                    type="date"
                    value={form.publishedAt}
                    onChange={(e) => setForm((p) => ({ ...p, publishedAt: e.target.value }))}
                    className="w-full bg-sheet border border-rule-strong px-3 py-2 font-mono text-xs"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <input
                  placeholder="Spot / Location"
                  value={form.location}
                  onChange={(e) => setForm((p) => ({ ...p, location: e.target.value }))}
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
              <input
                placeholder="Tags (comma separated)"
                value={form.tagsText}
                onChange={(e) => setForm((p) => ({ ...p, tagsText: e.target.value }))}
                className="w-full bg-sheet border border-rule-strong px-3 py-2 text-sm"
              />
              <div className="flex gap-6 pt-2">
                <label className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em]">
                  <input
                    type="checkbox"
                    checked={form.published}
                    onChange={(e) => setForm((p) => ({ ...p, published: e.target.checked }))}
                    className="w-4 h-4 accent-[#d13b22]"
                  />
                  Published
                </label>
                <label className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em]">
                  <input
                    type="checkbox"
                    checked={form.featured}
                    onChange={(e) => setForm((p) => ({ ...p, featured: e.target.checked }))}
                    className="w-4 h-4 accent-[#d9b24c]"
                  />
                  Featured
                </label>
              </div>
            </div>
            <div className="sticky bottom-0 bg-sheet border-t border-rule px-6 py-4 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="px-4 py-2 border border-rule-strong font-mono text-[10px] uppercase"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2 bg-ink text-paper font-mono text-[10px] uppercase tracking-[0.18em] hover:bg-vermilion inline-flex items-center gap-2"
              >
                {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                Save Photo
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={`Delete "${deleteTarget?.title ?? ''}"?`}
        description="Deletes the photograph metadata and cleans up its Vercel Blob image file."
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void handleDelete()}
      />
    </div>
  )
}
