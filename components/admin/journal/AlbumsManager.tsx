'use client'

import { useState, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import { Plus, Pencil, Trash2, Eye, EyeOff, X, Loader2, Check } from 'lucide-react'
import {
  bulkSetJournalPhotosPublishedAction,
  createJournalAlbumAction,
  deleteJournalAlbumAction,
  setAlbumPhotosAction,
  toggleJournalAlbumPublishedAction,
  updateJournalAlbumAction,
} from '@/actions/journal'
import { slugify } from '@/lib/url'
import { useToast } from '../ToastProvider'
import ConfirmDialog from '../ConfirmDialog'
import ImageUploader from '../ImageUploader'
import type { AdminPhotoRow } from './PhotosManager'

export interface AdminAlbumRow {
  id: string
  title: string
  slug: string
  description: string
  coverImage: string | null
  category: string
  albumDate: string | null
  location: string
  city: string
  country: string
  displayOrder: number
  published: boolean
  featured: boolean
  photoIds: string[]
}

export default function AlbumsManager({
  initialAlbums,
  allPhotos,
}: {
  initialAlbums: AdminAlbumRow[]
  allPhotos: AdminPhotoRow[]
}) {
  const router = useRouter()
  const { notify } = useToast()
  const [albums, setAlbums] = useState(initialAlbums)
  const [photos, setPhotos] = useState(allPhotos)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [publishingSelected, setPublishingSelected] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<AdminAlbumRow | null>(null)
  const [deleting, setDeleting] = useState(false)

  const photoById = new Map(photos.map((p) => [p.id, p]))

  const [form, setForm] = useState({
    title: '',
    slug: '',
    description: '',
    coverImage: '',
    category: 'Collection',
    albumDate: '',
    location: '',
    city: '',
    country: '',
    published: true,
    featured: false,
    displayOrder: initialAlbums.length,
    photoIds: [] as string[],
  })

  const openCreate = () => {
    setEditingId(null)
    setForm({
      title: '',
      slug: '',
      description: '',
      coverImage: '',
      category: 'Collection',
      albumDate: '',
      location: '',
      city: '',
      country: '',
      published: true,
      featured: false,
      displayOrder: albums.length,
      photoIds: [],
    })
    setDrawerOpen(true)
  }

  const openEdit = (a: AdminAlbumRow) => {
    setEditingId(a.id)
    setForm({
      title: a.title,
      slug: a.slug,
      description: a.description,
      coverImage: a.coverImage || '',
      category: a.category,
      albumDate: a.albumDate ? a.albumDate.slice(0, 10) : '',
      location: a.location,
      city: a.city,
      country: a.country,
      published: a.published,
      featured: a.featured,
      displayOrder: a.displayOrder,
      photoIds: a.photoIds || [],
    })
    setDrawerOpen(true)
  }

  const togglePhoto = (photoId: string) => {
    setForm((prev) => ({
      ...prev,
      photoIds: prev.photoIds.includes(photoId)
        ? prev.photoIds.filter((id) => id !== photoId)
        : [...prev.photoIds, photoId],
    }))
  }

  const selectedDraftPhotoIds = form.photoIds.filter((id) => {
    const ph = photoById.get(id)
    return ph && !ph.published
  })

  const handlePublishSelectedDrafts = async () => {
    if (selectedDraftPhotoIds.length === 0) return
    setPublishingSelected(true)
    const res = await bulkSetJournalPhotosPublishedAction(selectedDraftPhotoIds, true)
    setPublishingSelected(false)
    if (!res.ok) {
      notify(res.error || 'Failed to publish selected photos.', 'error')
      return
    }
    const idSet = new Set(selectedDraftPhotoIds)
    setPhotos((prev) => prev.map((p) => (idSet.has(p.id) ? { ...p, published: true } : p)))
    notify(res.message || 'Selected photos published.')
    router.refresh()
  }

  const handleSave = async (e: FormEvent) => {
    e.preventDefault()
    setSaving(true)
    const { photoIds, ...albumPayload } = form
    const cleanPayload = {
      ...albumPayload,
      slug: albumPayload.slug || slugify(albumPayload.title),
      coverImage: albumPayload.coverImage || null,
      albumDate: albumPayload.albumDate || null,
    }

    const res = editingId
      ? await updateJournalAlbumAction(editingId, cleanPayload)
      : await createJournalAlbumAction(cleanPayload)

    if (!res.ok) {
      setSaving(false)
      notify(res.error || 'Save failed.', 'error')
      return
    }

    const albumId = editingId || res.data?.id
    if (albumId) {
      await setAlbumPhotosAction(albumId, photoIds)
    }

    setSaving(false)
    notify(res.message || 'Album saved.')
    setDrawerOpen(false)
    router.refresh()
    window.location.reload()
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    const res = await deleteJournalAlbumAction(deleteTarget.id)
    setDeleting(false)
    if (!res.ok) {
      notify(res.error || 'Delete failed.', 'error')
      return
    }
    setAlbums((prev) => prev.filter((a) => a.id !== deleteTarget.id))
    setDeleteTarget(null)
    notify(res.message || 'Deleted.')
    router.refresh()
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-rule-strong">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-vermilion mb-2">
            The Journal · Photo Collections
          </p>
          <h1 className="font-sans text-3xl md:text-4xl font-semibold tracking-[-0.03em]">
            Albums <span className="font-serif italic font-normal text-pencil">({albums.length})</span>
          </h1>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-5 py-3 bg-ink text-paper font-mono text-[10px] uppercase tracking-[0.2em] hover:bg-vermilion transition-colors"
        >
          <Plus className="w-4 h-4" /> Create Album
        </button>
      </div>

      {albums.length === 0 ? (
        <div className="border border-dashed border-rule-strong bg-sheet p-12 text-center">
          <p className="font-serif italic text-2xl mb-2">No albums created yet.</p>
          <p className="font-sans text-sm text-graphite">Group photographs into curated sets.</p>
        </div>
      ) : (
        <div className="border border-rule-strong bg-sheet divide-y divide-rule">
          {albums.map((a) => (
            <div key={a.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4 min-w-0">
                <div className="w-20 aspect-[16/10] bg-stone border border-rule overflow-hidden shrink-0">
                  {a.coverImage && (
                    // eslint-disable-next-line @next/next/no-img-element -- Mixed Blob/external cover
                    <img src={a.coverImage} alt={a.title} className="w-full h-full object-cover" />
                  )}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h2 className="font-sans text-lg font-medium truncate">{a.title}</h2>
                    <span className={`font-mono text-[9px] uppercase px-2 py-0.5 border ${a.published ? 'border-forest text-forest' : 'border-pencil text-pencil'}`}>
                      {a.published ? 'Published' : 'Draft'}
                    </span>
                  </div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-pencil">
                    /journal/photography/{a.slug} · {a.photoIds.length} photos
                    {(() => {
                      const draftCount = a.photoIds.filter((id) => {
                        const ph = photoById.get(id)
                        return ph && !ph.published
                      }).length
                      return draftCount > 0 ? ` (${draftCount} draft)` : ''
                    })()}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={async () => {
                    const res = await toggleJournalAlbumPublishedAction(a.id, !a.published)
                    if (res.ok) {
                      setAlbums((prev) => prev.map((x) => (x.id === a.id ? { ...x, published: !a.published } : x)))
                      notify(res.message || 'Updated.')
                      router.refresh()
                    }
                  }}
                  className="p-2 border border-rule-strong hover:bg-ink hover:text-paper"
                >
                  {a.published ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
                <button
                  type="button"
                  onClick={() => openEdit(a)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 border border-rule-strong font-mono text-[10px] uppercase hover:bg-ink hover:text-paper"
                >
                  <Pencil className="w-3.5 h-3.5" /> Edit
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(a)}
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
                {editingId ? 'Edit Album' : 'Create Album'}
              </h2>
              <button type="button" onClick={() => setDrawerOpen(false)} className="p-2 border border-rule-strong">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 space-y-4 flex-1">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  required
                  placeholder="Album title *"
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
                  placeholder="album-slug *"
                  value={form.slug}
                  onChange={(e) => setForm((p) => ({ ...p, slug: slugify(e.target.value) }))}
                  className="bg-sheet border border-rule-strong px-3 py-2 font-mono text-xs"
                />
              </div>
              <textarea
                rows={2}
                placeholder="Description"
                value={form.description}
                onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                className="w-full bg-sheet border border-rule-strong px-3 py-2 text-sm"
              />
              <ImageUploader
                label="Cover Image"
                folder="journal-albums"
                value={form.coverImage}
                onChange={(url) => setForm((p) => ({ ...p, coverImage: url }))}
              />
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <input
                  placeholder="Category"
                  value={form.category}
                  onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                  className="bg-sheet border border-rule-strong px-3 py-2 text-sm"
                />
                <input
                  type="date"
                  value={form.albumDate}
                  onChange={(e) => setForm((p) => ({ ...p, albumDate: e.target.value }))}
                  className="bg-sheet border border-rule-strong px-3 py-2 font-mono text-xs"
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

              <div className="space-y-3 pt-3 border-t border-rule">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-graphite">
                    Assign Photographs ({form.photoIds.length} selected)
                  </p>
                  {selectedDraftPhotoIds.length > 0 && (
                    <button
                      type="button"
                      disabled={publishingSelected}
                      onClick={() => void handlePublishSelectedDrafts()}
                      className="inline-flex items-center gap-1.5 px-3 py-1 bg-forest text-paper font-mono text-[9px] uppercase tracking-[0.14em] hover:bg-ink transition-colors disabled:opacity-60"
                    >
                      {publishingSelected ? <Loader2 className="w-3 h-3 animate-spin" /> : <Eye className="w-3 h-3" />}
                      Publish {selectedDraftPhotoIds.length} Selected Draft{selectedDraftPhotoIds.length === 1 ? '' : 's'}
                    </button>
                  )}
                </div>
                {selectedDraftPhotoIds.length > 0 && (
                  <p className="text-xs text-graphite bg-ochre/15 border border-ochre px-3 py-2">
                    <strong>{selectedDraftPhotoIds.length}</strong> selected {selectedDraftPhotoIds.length === 1 ? 'photo is' : 'photos are'} still Drafts and will stay hidden on the public album page until published.
                  </p>
                )}
                {photos.length === 0 ? (
                  <p className="text-xs text-pencil">Upload photos in Photography first.</p>
                ) : (
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5 max-h-72 overflow-y-auto p-1">
                    {photos.map((p) => {
                      const selected = form.photoIds.includes(p.id)
                      return (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => togglePhoto(p.id)}
                          className={`relative aspect-square overflow-hidden border-2 transition-colors ${
                            selected ? 'border-vermilion' : 'border-rule opacity-75 hover:opacity-100'
                          }`}
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element -- Mixed Blob/external picker thumb */}
                          <img src={p.imageUrl} alt={p.title} className="w-full h-full object-cover" />
                          <span
                            className={`absolute bottom-1 left-1 font-mono text-[8px] uppercase tracking-[0.12em] px-1.5 py-0.5 ${
                              p.published ? 'bg-forest text-paper' : 'bg-ink/90 text-paper'
                            }`}
                          >
                            {p.published ? 'Live' : 'Draft'}
                          </span>
                          {selected && (
                            <span className="absolute top-1 right-1 w-5 h-5 bg-vermilion text-paper flex items-center justify-center">
                              <Check className="w-3 h-3" />
                            </span>
                          )}
                        </button>
                      )
                    })}
                  </div>
                )}
              </div>

              <label className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em]">
                <input
                  type="checkbox"
                  checked={form.published}
                  onChange={(e) => setForm((p) => ({ ...p, published: e.target.checked }))}
                  className="w-4 h-4 accent-[#d13b22]"
                />
                Published
              </label>
            </div>
            <div className="sticky bottom-0 bg-sheet border-t border-rule px-6 py-4 flex justify-end gap-3">
              <button type="button" onClick={() => setDrawerOpen(false)} className="px-4 py-2 border border-rule-strong font-mono text-[10px] uppercase">
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2 bg-ink text-paper font-mono text-[10px] uppercase tracking-[0.18em] hover:bg-vermilion inline-flex items-center gap-2"
              >
                {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                Save Album
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={`Delete album "${deleteTarget?.title ?? ''}"?`}
        description="The album collection is removed, while all individual photographs stay preserved."
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void handleDelete()}
      />
    </div>
  )
}
