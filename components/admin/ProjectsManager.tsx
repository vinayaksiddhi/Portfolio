'use client'

import { useState, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import {
  Plus,
  Pencil,
  Trash2,
  Eye,
  EyeOff,
  Star,
  ArrowUp,
  ArrowDown,
  X,
  Loader2,
  ExternalLink,
} from 'lucide-react'
import {
  createProjectAction,
  updateProjectAction,
  deleteProjectAction,
  toggleProjectPublishedAction,
  toggleProjectFeaturedAction,
  reorderProjectsAction,
} from '@/actions/admin'
import { parseCsvOrLines, parseLines } from '@/lib/validators'
import { slugify } from '@/lib/url'
import { useToast } from './ToastProvider'
import ConfirmDialog from './ConfirmDialog'
import ImageUploader from './ImageUploader'

export interface AdminProjectRow {
  id: string
  displayCode: string
  slug: string
  title: string
  subtitle: string
  shortDescription: string
  fullDescription: string
  category: string
  year: string
  role: string
  context: string
  status: string
  accentColor: string
  techStack: string[]
  highlights: string[]
  coverImage: string | null
  galleryImages: string[]
  githubUrl: string | null
  liveUrl: string | null
  note: string | null
  displayOrder: number
  published: boolean
  featured: boolean
  updatedAt: string
}

interface FormState {
  title: string
  slug: string
  subtitle: string
  shortDescription: string
  fullDescription: string
  category: 'Build' | 'Hackathon' | 'Experiment' | 'Design'
  year: string
  role: string
  context: string
  status: 'Completed' | 'In Progress' | 'Concept'
  accentColor: string
  techStackText: string
  highlightsText: string
  coverImage: string
  galleryImages: string[]
  githubUrl: string
  liveUrl: string
  note: string
  displayOrder: number
  published: boolean
  featured: boolean
}

function emptyForm(nextOrder: number): FormState {
  return {
    title: '',
    slug: '',
    subtitle: '',
    shortDescription: '',
    fullDescription: '',
    category: 'Build',
    year: String(new Date().getFullYear()),
    role: '',
    context: '',
    status: 'Completed',
    accentColor: '#d13b22',
    techStackText: '',
    highlightsText: '',
    coverImage: '',
    galleryImages: [],
    githubUrl: '',
    liveUrl: '',
    note: '',
    displayOrder: nextOrder,
    published: true,
    featured: false,
  }
}

export default function ProjectsManager({ initialItems }: { initialItems: AdminProjectRow[] }) {
  const router = useRouter()
  const { notify } = useToast()
  const [items, setItems] = useState<AdminProjectRow[]>(initialItems)
  const [filter, setFilter] = useState<'all' | 'published' | 'draft'>('all')
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState<FormState>(() => emptyForm(initialItems.length))
  const [newGalleryUrl, setNewGalleryUrl] = useState('')
  const [saving, setSaving] = useState(false)
  const [busyId, setBusyId] = useState<string | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<AdminProjectRow | null>(null)
  const [deleting, setDeleting] = useState(false)

  const filtered = items.filter((item) => {
    if (filter === 'published') return item.published
    if (filter === 'draft') return !item.published
    return true
  })

  const openCreate = () => {
    setEditingId(null)
    setForm(emptyForm(items.length))
    setNewGalleryUrl('')
    setDrawerOpen(true)
  }

  const openEdit = (item: AdminProjectRow) => {
    setEditingId(item.id)
    setForm({
      title: item.title,
      slug: item.slug,
      subtitle: item.subtitle,
      shortDescription: item.shortDescription,
      fullDescription: item.fullDescription,
      category: (item.category as FormState['category']) || 'Build',
      year: item.year,
      role: item.role,
      context: item.context,
      status: (item.status as FormState['status']) || 'Completed',
      accentColor: item.accentColor || '#d13b22',
      techStackText: (item.techStack || []).join(', '),
      highlightsText: (item.highlights || []).join('\n'),
      coverImage: item.coverImage || '',
      galleryImages: Array.isArray(item.galleryImages) ? item.galleryImages : [],
      githubUrl: item.githubUrl || '',
      liveUrl: item.liveUrl || '',
      note: item.note || '',
      displayOrder: item.displayOrder,
      published: item.published,
      featured: item.featured,
    })
    setNewGalleryUrl('')
    setDrawerOpen(true)
  }

  const handleSave = async (e: FormEvent) => {
    e.preventDefault()
    setSaving(true)

    const payload = {
      title: form.title,
      slug: form.slug || slugify(form.title),
      subtitle: form.subtitle,
      shortDescription: form.shortDescription,
      fullDescription: form.fullDescription,
      category: form.category,
      year: form.year,
      role: form.role,
      context: form.context,
      status: form.status,
      accentColor: form.accentColor,
      techStack: parseCsvOrLines(form.techStackText),
      highlights: parseLines(form.highlightsText),
      coverImage: form.coverImage || null,
      galleryImages: form.galleryImages.filter(Boolean),
      githubUrl: form.githubUrl || null,
      liveUrl: form.liveUrl || null,
      note: form.note || null,
      displayOrder: Number(form.displayOrder) || 0,
      published: form.published,
      featured: form.featured,
    }

    const res = editingId
      ? await updateProjectAction(editingId, payload)
      : await createProjectAction(payload)

    setSaving(false)
    if (!res.ok) {
      notify(res.error, 'error')
      return
    }
    notify(res.message)
    setDrawerOpen(false)
    router.refresh()
    // Refresh local snapshot from server
    window.location.reload()
  }

  const handleTogglePublished = async (item: AdminProjectRow) => {
    setBusyId(item.id)
    const nextVal = !item.published
    const res = await toggleProjectPublishedAction(item.id, nextVal)
    setBusyId(null)
    if (!res.ok) {
      notify(res.error, 'error')
      return
    }
    setItems((prev) => prev.map((p) => (p.id === item.id ? { ...p, published: nextVal } : p)))
    notify(res.message)
    router.refresh()
  }

  const handleToggleFeatured = async (item: AdminProjectRow) => {
    setBusyId(item.id)
    const nextVal = !item.featured
    const res = await toggleProjectFeaturedAction(item.id, nextVal)
    setBusyId(null)
    if (!res.ok) {
      notify(res.error, 'error')
      return
    }
    setItems((prev) => prev.map((p) => (p.id === item.id ? { ...p, featured: nextVal } : p)))
    notify(res.message)
    router.refresh()
  }

  const handleMove = async (index: number, delta: number) => {
    const targetIdx = index + delta
    if (targetIdx < 0 || targetIdx >= items.length) return
    const next = [...items]
    const [moved] = next.splice(index, 1)
    next.splice(targetIdx, 0, moved)
    const updated = next.map((p, idx) => ({
      ...p,
      displayOrder: idx,
      displayCode: String(idx + 1).padStart(2, '0'),
    }))
    setItems(updated)
    const res = await reorderProjectsAction(updated.map((p) => p.id))
    if (!res.ok) {
      notify(res.error, 'error')
      setItems(items)
      return
    }
    notify(res.message)
    router.refresh()
  }

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    const res = await deleteProjectAction(deleteTarget.id)
    setDeleting(false)
    if (!res.ok) {
      notify(res.error, 'error')
      return
    }
    setItems((prev) => prev.filter((p) => p.id !== deleteTarget.id))
    notify(res.message)
    setDeleteTarget(null)
    router.refresh()
  }

  const addGalleryImage = (url: string) => {
    const trimmed = url.trim()
    if (!trimmed) return
    setForm((prev) => ({
      ...prev,
      galleryImages: prev.galleryImages.includes(trimmed)
        ? prev.galleryImages
        : [...prev.galleryImages, trimmed],
    }))
    setNewGalleryUrl('')
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-rule-strong">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-vermilion mb-2">
            Module 01 · Selected Work
          </p>
          <h1 className="font-sans text-3xl md:text-4xl font-semibold tracking-[-0.03em] text-ink">
            Projects <span className="font-serif italic font-normal text-pencil">({items.length})</span>
          </h1>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-5 py-3 bg-ink text-paper font-mono text-[11px] uppercase tracking-[0.2em] hover:bg-vermilion transition-colors self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Add Project
        </button>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center gap-2">
        {(['all', 'published', 'draft'] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setFilter(tab)}
            className={`px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.18em] border transition-colors ${
              filter === tab
                ? 'bg-ink text-paper border-ink'
                : 'border-rule-strong text-graphite hover:text-ink bg-sheet'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* List */}
      {filtered.length === 0 ? (
        <div className="border border-dashed border-rule-strong bg-sheet p-12 text-center">
          <p className="font-serif italic text-2xl text-ink mb-2">No projects in this view.</p>
          <p className="font-sans text-sm text-graphite mb-6">
            Add a new project or switch your filter tab.
          </p>
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-ink text-paper font-mono text-[10px] uppercase tracking-[0.18em] hover:bg-vermilion transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            Create First Project
          </button>
        </div>
      ) : (
        <div className="border border-rule-strong bg-sheet divide-y divide-rule">
          {filtered.map((item) => {
            const realIndex = items.findIndex((x) => x.id === item.id)
            return (
              <div
                key={item.id}
                className="p-4 md:p-5 flex flex-col lg:flex-row lg:items-center gap-4 justify-between hover:bg-paper/70 transition-colors"
              >
                <div className="flex items-start sm:items-center gap-4 min-w-0">
                  <div className="w-24 aspect-[16/10] bg-ink border border-rule overflow-hidden shrink-0">
                    {item.coverImage ? (
                      // eslint-disable-next-line @next/next/no-img-element -- Supports Vercel Blob and local preview images
                      <img
                        src={item.coverImage}
                        alt={item.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center font-mono text-[9px] text-paper/50">
                        NO IMG
                      </div>
                    )}
                  </div>

                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[10px] text-vermilion tabular-nums">
                        {String(realIndex + 1).padStart(2, '0')}
                      </span>
                      <h2 className="font-sans text-lg font-medium text-ink truncate">
                        {item.title}
                      </h2>
                      <span
                        className={`font-mono text-[9px] uppercase tracking-[0.18em] px-2 py-0.5 border ${
                          item.published
                            ? 'border-forest text-forest bg-forest/5'
                            : 'border-pencil text-pencil bg-stone'
                        }`}
                      >
                        {item.published ? 'Published' : 'Draft'}
                      </span>
                      {item.featured && (
                        <span className="font-mono text-[9px] uppercase tracking-[0.18em] px-2 py-0.5 border border-ochre text-ink bg-ochre/25">
                          Featured
                        </span>
                      )}
                    </div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-pencil truncate">
                      {item.category} · {item.year} · /{item.slug}
                    </p>
                    <p className="font-sans text-sm text-graphite line-clamp-1">
                      {item.shortDescription}
                    </p>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    title="Move up"
                    disabled={realIndex === 0}
                    onClick={() => void handleMove(realIndex, -1)}
                    className="p-2 border border-rule-strong text-graphite hover:bg-ink hover:text-paper disabled:opacity-30 transition-colors"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    title="Move down"
                    disabled={realIndex === items.length - 1}
                    onClick={() => void handleMove(realIndex, 1)}
                    className="p-2 border border-rule-strong text-graphite hover:bg-ink hover:text-paper disabled:opacity-30 transition-colors"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    title={item.featured ? 'Unfeature' : 'Mark featured'}
                    disabled={busyId === item.id}
                    onClick={() => void handleToggleFeatured(item)}
                    className={`p-2 border transition-colors ${
                      item.featured
                        ? 'border-ochre bg-ochre/25 text-ink'
                        : 'border-rule-strong text-graphite hover:border-ink hover:text-ink'
                    }`}
                  >
                    <Star className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    title={item.published ? 'Move to draft' : 'Publish'}
                    disabled={busyId === item.id}
                    onClick={() => void handleTogglePublished(item)}
                    className="p-2 border border-rule-strong text-graphite hover:bg-ink hover:text-paper transition-colors"
                  >
                    {item.published ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                  {item.liveUrl && (
                    <a
                      href={item.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      title="Open live demo"
                      className="p-2 border border-rule-strong text-graphite hover:border-cobalt hover:text-cobalt transition-colors"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => openEdit(item)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 border border-rule-strong font-mono text-[10px] uppercase tracking-[0.16em] text-ink hover:bg-ink hover:text-paper transition-colors"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    title="Delete project"
                    onClick={() => setDeleteTarget(item)}
                    className="p-2 border border-rule-strong text-vermilion hover:bg-vermilion hover:text-paper hover:border-vermilion transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Create / Edit Slide-Over Drawer */}
      {drawerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[240] bg-ink/60 backdrop-blur-xs flex justify-end"
          onClick={() => !saving && setDrawerOpen(false)}
        >
          <form
            onSubmit={handleSave}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl bg-paper border-l border-rule-strong h-full overflow-y-auto flex flex-col"
          >
            <div className="sticky top-0 z-10 bg-sheet border-b border-rule px-6 py-4 flex items-center justify-between">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-vermilion">
                  {editingId ? 'Edit Record' : 'New Record'}
                </p>
                <h2 className="font-sans text-xl font-semibold text-ink">
                  {editingId ? form.title || 'Project' : 'Create Project'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="p-2 border border-rule-strong hover:bg-ink hover:text-paper transition-colors"
                aria-label="Close editor"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-5 flex-1">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-[0.2em] text-graphite mb-1.5">
                    Title *
                  </label>
                  <input
                    required
                    type="text"
                    value={form.title}
                    onChange={(e) => {
                      const val = e.target.value
                      setForm((prev) => ({
                        ...prev,
                        title: val,
                        slug: editingId ? prev.slug : slugify(val),
                      }))
                    }}
                    className="w-full bg-sheet border border-rule-strong px-3.5 py-2.5 text-sm focus:border-vermilion focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-[0.2em] text-graphite mb-1.5">
                    Slug *
                  </label>
                  <input
                    required
                    type="text"
                    value={form.slug}
                    onChange={(e) => setForm((prev) => ({ ...prev, slug: slugify(e.target.value) }))}
                    placeholder="event-planner"
                    className="w-full bg-sheet border border-rule-strong px-3.5 py-2.5 font-mono text-xs focus:border-vermilion focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase tracking-[0.2em] text-graphite mb-1.5">
                  Subtitle
                </label>
                <input
                  type="text"
                  value={form.subtitle}
                  onChange={(e) => setForm((prev) => ({ ...prev, subtitle: e.target.value }))}
                  placeholder="IEEE Open Day · Visual System & Interactive Game"
                  className="w-full bg-sheet border border-rule-strong px-3.5 py-2.5 text-sm focus:border-vermilion focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-[0.2em] text-graphite mb-1.5">
                    Category
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, category: e.target.value as FormState['category'] }))
                    }
                    className="w-full bg-sheet border border-rule-strong px-3 py-2.5 text-sm focus:border-vermilion focus:outline-none"
                  >
                    <option value="Build">Build</option>
                    <option value="Hackathon">Hackathon</option>
                    <option value="Experiment">Experiment</option>
                    <option value="Design">Design</option>
                  </select>
                </div>
                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-[0.2em] text-graphite mb-1.5">
                    Status
                  </label>
                  <select
                    value={form.status}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, status: e.target.value as FormState['status'] }))
                    }
                    className="w-full bg-sheet border border-rule-strong px-3 py-2.5 text-sm focus:border-vermilion focus:outline-none"
                  >
                    <option value="Completed">Completed</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Concept">Concept</option>
                  </select>
                </div>
                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-[0.2em] text-graphite mb-1.5">
                    Year
                  </label>
                  <input
                    type="text"
                    value={form.year}
                    onChange={(e) => setForm((prev) => ({ ...prev, year: e.target.value }))}
                    className="w-full bg-sheet border border-rule-strong px-3 py-2.5 font-mono text-xs focus:border-vermilion focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-[0.2em] text-graphite mb-1.5">
                    Accent
                  </label>
                  <div className="flex items-center gap-2 bg-sheet border border-rule-strong px-2 py-1.5">
                    <input
                      type="color"
                      value={form.accentColor}
                      onChange={(e) => setForm((prev) => ({ ...prev, accentColor: e.target.value }))}
                      className="w-7 h-7 border-0 bg-transparent cursor-pointer"
                    />
                    <input
                      type="text"
                      value={form.accentColor}
                      onChange={(e) => setForm((prev) => ({ ...prev, accentColor: e.target.value }))}
                      className="w-full font-mono text-[11px] bg-transparent focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-[0.2em] text-graphite mb-1.5">
                    Role
                  </label>
                  <input
                    type="text"
                    value={form.role}
                    onChange={(e) => setForm((prev) => ({ ...prev, role: e.target.value }))}
                    className="w-full bg-sheet border border-rule-strong px-3.5 py-2.5 text-sm focus:border-vermilion focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-[0.2em] text-graphite mb-1.5">
                    Context
                  </label>
                  <input
                    type="text"
                    value={form.context}
                    onChange={(e) => setForm((prev) => ({ ...prev, context: e.target.value }))}
                    className="w-full bg-sheet border border-rule-strong px-3.5 py-2.5 text-sm focus:border-vermilion focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase tracking-[0.2em] text-graphite mb-1.5">
                  Short Description *
                </label>
                <textarea
                  required
                  rows={2}
                  value={form.shortDescription}
                  onChange={(e) => setForm((prev) => ({ ...prev, shortDescription: e.target.value }))}
                  className="w-full bg-sheet border border-rule-strong px-3.5 py-2.5 text-sm focus:border-vermilion focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase tracking-[0.2em] text-graphite mb-1.5">
                  Full Case Study Description *
                </label>
                <textarea
                  required
                  rows={4}
                  value={form.fullDescription}
                  onChange={(e) => setForm((prev) => ({ ...prev, fullDescription: e.target.value }))}
                  className="w-full bg-sheet border border-rule-strong px-3.5 py-2.5 text-sm focus:border-vermilion focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase tracking-[0.2em] text-graphite mb-1.5">
                  Tech Stack (comma separated)
                </label>
                <input
                  type="text"
                  value={form.techStackText}
                  onChange={(e) => setForm((prev) => ({ ...prev, techStackText: e.target.value }))}
                  placeholder="Next.js, Drizzle ORM, PostgreSQL"
                  className="w-full bg-sheet border border-rule-strong px-3.5 py-2.5 text-sm focus:border-vermilion focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase tracking-[0.2em] text-graphite mb-1.5">
                  Highlights (one per line)
                </label>
                <textarea
                  rows={3}
                  value={form.highlightsText}
                  onChange={(e) => setForm((prev) => ({ ...prev, highlightsText: e.target.value }))}
                  className="w-full bg-sheet border border-rule-strong px-3.5 py-2.5 text-sm focus:border-vermilion focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-[0.2em] text-graphite mb-1.5">
                    GitHub URL
                  </label>
                  <input
                    type="text"
                    value={form.githubUrl}
                    onChange={(e) => setForm((prev) => ({ ...prev, githubUrl: e.target.value }))}
                    placeholder="https://github.com/..."
                    className="w-full bg-sheet border border-rule-strong px-3.5 py-2.5 font-mono text-xs focus:border-vermilion focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-[0.2em] text-graphite mb-1.5">
                    Live Demo URL
                  </label>
                  <input
                    type="text"
                    value={form.liveUrl}
                    onChange={(e) => setForm((prev) => ({ ...prev, liveUrl: e.target.value }))}
                    placeholder="https://..."
                    className="w-full bg-sheet border border-rule-strong px-3.5 py-2.5 font-mono text-xs focus:border-vermilion focus:outline-none"
                  />
                </div>
              </div>

              <ImageUploader
                label="Cover Image"
                folder="projects"
                value={form.coverImage}
                onChange={(url) => setForm((prev) => ({ ...prev, coverImage: url }))}
                hint="Max 5 MB · Vercel Blob"
              />

              {/* Gallery Manager */}
              <div className="space-y-3 border border-rule p-4 bg-stone/30">
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-graphite">
                  Gallery Images ({form.galleryImages.length})
                </p>
                {form.galleryImages.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {form.galleryImages.map((imgUrl, idx) => (
                      <div key={`${imgUrl}-${idx}`} className="relative border border-rule-strong bg-ink aspect-[16/10] group">
                        {/* eslint-disable-next-line @next/next/no-img-element -- Arbitrary gallery preview URLs */}
                        <img src={imgUrl} alt={`Gallery ${idx + 1}`} className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() =>
                            setForm((prev) => ({
                              ...prev,
                              galleryImages: prev.galleryImages.filter((_, i) => i !== idx),
                            }))
                          }
                          aria-label="Remove gallery image"
                          className="absolute top-1.5 right-1.5 p-1 bg-vermilion text-paper hover:bg-ink transition-colors"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
                <ImageUploader
                  label="Upload Gallery Image"
                  folder="gallery"
                  value={newGalleryUrl}
                  onChange={(url) => {
                    if (url) addGalleryImage(url)
                  }}
                />
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase tracking-[0.2em] text-graphite mb-1.5">
                  Optional Editorial Note
                </label>
                <input
                  type="text"
                  value={form.note}
                  onChange={(e) => setForm((prev) => ({ ...prev, note: e.target.value }))}
                  className="w-full bg-sheet border border-rule-strong px-3.5 py-2.5 text-sm focus:border-vermilion focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center gap-6 pt-2">
                <label className="inline-flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.16em] text-ink cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.published}
                    onChange={(e) => setForm((prev) => ({ ...prev, published: e.target.checked }))}
                    className="w-4 h-4 accent-[#d13b22]"
                  />
                  Published on site
                </label>
                <label className="inline-flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.16em] text-ink cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.featured}
                    onChange={(e) => setForm((prev) => ({ ...prev, featured: e.target.checked }))}
                    className="w-4 h-4 accent-[#d9b24c]"
                  />
                  Featured project
                </label>
              </div>
            </div>

            <div className="sticky bottom-0 bg-sheet border-t border-rule px-6 py-4 flex items-center justify-end gap-3">
              <button
                type="button"
                disabled={saving}
                onClick={() => setDrawerOpen(false)}
                className="px-4 py-2.5 border border-rule-strong font-mono text-[10px] uppercase tracking-[0.18em] text-ink hover:bg-stone transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-ink text-paper font-mono text-[10px] uppercase tracking-[0.2em] hover:bg-vermilion transition-colors disabled:opacity-60"
              >
                {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                {editingId ? 'Save Changes' : 'Create Project'}
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={`Delete "${deleteTarget?.title ?? ''}"?`}
        description="This permanently removes the project from Neon PostgreSQL and deletes any uploaded Vercel Blob assets associated exclusively with it."
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void handleConfirmDelete()}
      />
    </div>
  )
}
