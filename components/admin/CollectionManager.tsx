'use client'

import { useState, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import { Plus, Pencil, Trash2, Eye, EyeOff, ArrowUp, ArrowDown, X, Loader2 } from 'lucide-react'
import type { ActionResult } from '@/actions/admin'
import { useToast } from './ToastProvider'
import ConfirmDialog from './ConfirmDialog'
import ImageUploader from './ImageUploader'

export type FieldDef =
  | { name: string; label: string; type: 'text' | 'textarea' | 'url'; required?: boolean; placeholder?: string }
  | { name: string; label: string; type: 'select'; options: string[]; required?: boolean }
  | { name: string; label: string; type: 'lines' | 'csv'; placeholder?: string }
  | { name: string; label: string; type: 'image'; folder: 'certifications' | 'achievements' | 'beyond' | 'projects' }
  | { name: string; label: string; type: 'checkbox' }

export interface ManagedRecord {
  id: string
  published: boolean
  displayOrder: number
  [key: string]: unknown
}

interface CollectionManagerProps {
  moduleLabel: string
  title: string
  subtitle: string
  singularName: string
  primaryField: string
  secondaryField?: string
  badgeField?: string
  fields: FieldDef[]
  initialItems: ManagedRecord[]
  defaults: Record<string, unknown>
  onCreate: (payload: Record<string, unknown>) => Promise<ActionResult>
  onUpdate: (id: string, payload: Record<string, unknown>) => Promise<ActionResult>
  onDelete: (id: string) => Promise<ActionResult>
  onTogglePublished: (id: string, published: boolean) => Promise<ActionResult>
  onReorder: (orderedIds: string[]) => Promise<ActionResult>
}

export default function CollectionManager({
  moduleLabel,
  title,
  subtitle,
  singularName,
  primaryField,
  secondaryField,
  badgeField,
  fields,
  initialItems,
  defaults,
  onCreate,
  onUpdate,
  onDelete,
  onTogglePublished,
  onReorder,
}: CollectionManagerProps) {
  const router = useRouter()
  const { notify } = useToast()
  const [items, setItems] = useState<ManagedRecord[]>(initialItems)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState<Record<string, unknown>>(defaults)
  const [saving, setSaving] = useState(false)
  const [busyId, setBusyId] = useState<string | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<ManagedRecord | null>(null)
  const [deleting, setDeleting] = useState(false)

  const openCreate = () => {
    setEditingId(null)
    setForm({ ...defaults, displayOrder: items.length, published: true })
    setDrawerOpen(true)
  }

  const openEdit = (item: ManagedRecord) => {
    const next: Record<string, unknown> = {
      displayOrder: item.displayOrder,
      published: item.published,
    }
    for (const f of fields) {
      const rawVal = item[f.name]
      if (f.type === 'lines') {
        next[f.name] = Array.isArray(rawVal) ? rawVal.join('\n') : String(rawVal ?? '')
      } else if (f.type === 'csv') {
        next[f.name] = Array.isArray(rawVal) ? rawVal.join(', ') : String(rawVal ?? '')
      } else if (f.type === 'checkbox') {
        next[f.name] = Boolean(rawVal)
      } else {
        next[f.name] = rawVal ?? ''
      }
    }
    setEditingId(item.id)
    setForm(next)
    setDrawerOpen(true)
  }

  const handleSave = async (e: FormEvent) => {
    e.preventDefault()
    setSaving(true)

    const payload: Record<string, unknown> = {
      displayOrder: Number(form.displayOrder) || 0,
      published: Boolean(form.published),
    }

    for (const f of fields) {
      const v = form[f.name]
      if (f.type === 'lines') {
        payload[f.name] = String(v ?? '')
          .split(/\r?\n/)
          .map((s) => s.trim())
          .filter(Boolean)
      } else if (f.type === 'csv') {
        payload[f.name] = String(v ?? '')
          .split(/\r?\n|,/)
          .map((s) => s.trim())
          .filter(Boolean)
      } else if (f.type === 'checkbox') {
        payload[f.name] = Boolean(v)
      } else if (f.type === 'url' || f.type === 'image') {
        const s = String(v ?? '').trim()
        payload[f.name] = s || null
      } else {
        payload[f.name] = String(v ?? '')
      }
    }

    const res = editingId ? await onUpdate(editingId, payload) : await onCreate(payload)
    setSaving(false)
    if (!res.ok) {
      notify(res.error, 'error')
      return
    }
    notify(res.message)
    setDrawerOpen(false)
    router.refresh()
    window.location.reload()
  }

  const handleTogglePublished = async (item: ManagedRecord) => {
    setBusyId(item.id)
    const nextVal = !item.published
    const res = await onTogglePublished(item.id, nextVal)
    setBusyId(null)
    if (!res.ok) {
      notify(res.error, 'error')
      return
    }
    setItems((prev) => prev.map((r) => (r.id === item.id ? { ...r, published: nextVal } : r)))
    notify(res.message)
    router.refresh()
  }

  const handleMove = async (idx: number, delta: number) => {
    const target = idx + delta
    if (target < 0 || target >= items.length) return
    const next = [...items]
    const [moved] = next.splice(idx, 1)
    next.splice(target, 0, moved)
    const reindexed = next.map((r, i) => ({ ...r, displayOrder: i }))
    setItems(reindexed)
    const res = await onReorder(reindexed.map((r) => r.id))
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
    const res = await onDelete(deleteTarget.id)
    setDeleting(false)
    if (!res.ok) {
      notify(res.error, 'error')
      return
    }
    setItems((prev) => prev.filter((r) => r.id !== deleteTarget.id))
    notify(res.message)
    setDeleteTarget(null)
    router.refresh()
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-rule-strong">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-vermilion mb-2">
            {moduleLabel}
          </p>
          <h1 className="font-sans text-3xl md:text-4xl font-semibold tracking-[-0.03em] text-ink">
            {title} <span className="font-serif italic font-normal text-pencil">({items.length})</span>
          </h1>
          <p className="font-sans text-sm text-graphite mt-1">{subtitle}</p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-5 py-3 bg-ink text-paper font-mono text-[11px] uppercase tracking-[0.2em] hover:bg-vermilion transition-colors self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Add {singularName}
        </button>
      </div>

      {items.length === 0 ? (
        <div className="border border-dashed border-rule-strong bg-sheet p-12 text-center">
          <p className="font-serif italic text-2xl text-ink mb-2">
            No {title.toLowerCase()} yet.
          </p>
          <p className="font-sans text-sm text-graphite mb-6">
            Add your first {singularName.toLowerCase()} to populate this section live.
          </p>
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-ink text-paper font-mono text-[10px] uppercase tracking-[0.18em] hover:bg-vermilion transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            Add {singularName}
          </button>
        </div>
      ) : (
        <div className="border border-rule-strong bg-sheet divide-y divide-rule">
          {items.map((item, idx) => (
            <div
              key={item.id}
              className="p-4 md:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-paper/70 transition-colors"
            >
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-[10px] text-vermilion tabular-nums">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <h2 className="font-sans text-base md:text-lg font-medium text-ink truncate">
                    {String(item[primaryField] ?? '')}
                  </h2>
                  {badgeField && item[badgeField] ? (
                    <span className="font-mono text-[9px] uppercase tracking-[0.16em] px-2 py-0.5 border border-rule-strong bg-paper text-graphite">
                      {String(item[badgeField])}
                    </span>
                  ) : null}
                  <span
                    className={`font-mono text-[9px] uppercase tracking-[0.18em] px-2 py-0.5 border ${
                      item.published
                        ? 'border-forest text-forest bg-forest/5'
                        : 'border-pencil text-pencil bg-stone'
                    }`}
                  >
                    {item.published ? 'Published' : 'Draft'}
                  </span>
                </div>
                {secondaryField && item[secondaryField] ? (
                  <p className="font-sans text-sm text-graphite line-clamp-1">
                    {String(item[secondaryField])}
                  </p>
                ) : null}
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => void handleMove(idx, -1)}
                  title="Move up"
                  className="p-2 border border-rule-strong text-graphite hover:bg-ink hover:text-paper disabled:opacity-30 transition-colors"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  disabled={idx === items.length - 1}
                  onClick={() => void handleMove(idx, 1)}
                  title="Move down"
                  className="p-2 border border-rule-strong text-graphite hover:bg-ink hover:text-paper disabled:opacity-30 transition-colors"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  disabled={busyId === item.id}
                  onClick={() => void handleTogglePublished(item)}
                  title={item.published ? 'Unpublish' : 'Publish'}
                  className="p-2 border border-rule-strong text-graphite hover:bg-ink hover:text-paper transition-colors"
                >
                  {item.published ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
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
                  onClick={() => setDeleteTarget(item)}
                  title="Delete"
                  className="p-2 border border-rule-strong text-vermilion hover:bg-vermilion hover:text-paper hover:border-vermilion transition-colors"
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
          className="fixed inset-0 z-[240] bg-ink/60 backdrop-blur-xs flex justify-end"
          onClick={() => !saving && setDrawerOpen(false)}
        >
          <form
            onSubmit={handleSave}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl bg-paper border-l border-rule-strong h-full overflow-y-auto flex flex-col"
          >
            <div className="sticky top-0 z-10 bg-sheet border-b border-rule px-6 py-4 flex items-center justify-between">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-vermilion">
                  {editingId ? `Edit ${singularName}` : `New ${singularName}`}
                </p>
                <h2 className="font-sans text-xl font-semibold text-ink">
                  {editingId ? String(form[primaryField] ?? singularName) : `Add ${singularName}`}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="p-2 border border-rule-strong hover:bg-ink hover:text-paper transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-5 flex-1">
              {fields.map((f) => {
                if (f.type === 'checkbox') {
                  return (
                    <label
                      key={f.name}
                      className="inline-flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.16em] text-ink cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={Boolean(form[f.name])}
                        onChange={(e) => setForm((p) => ({ ...p, [f.name]: e.target.checked }))}
                        className="w-4 h-4 accent-[#d13b22]"
                      />
                      {f.label}
                    </label>
                  )
                }
                if (f.type === 'image') {
                  return (
                    <ImageUploader
                      key={f.name}
                      label={f.label}
                      folder={f.folder}
                      value={String(form[f.name] ?? '')}
                      onChange={(url) => setForm((p) => ({ ...p, [f.name]: url }))}
                    />
                  )
                }
                if (f.type === 'select') {
                  return (
                    <div key={f.name}>
                      <label className="block font-mono text-[10px] uppercase tracking-[0.2em] text-graphite mb-1.5">
                        {f.label}
                      </label>
                      <select
                        value={String(form[f.name] ?? f.options[0])}
                        onChange={(e) => setForm((p) => ({ ...p, [f.name]: e.target.value }))}
                        className="w-full bg-sheet border border-rule-strong px-3.5 py-2.5 text-sm focus:border-vermilion focus:outline-none"
                      >
                        {f.options.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>
                  )
                }
                if (f.type === 'textarea' || f.type === 'lines') {
                  return (
                    <div key={f.name}>
                      <label className="block font-mono text-[10px] uppercase tracking-[0.2em] text-graphite mb-1.5">
                        {f.label}
                      </label>
                      <textarea
                        rows={f.type === 'lines' ? 5 : 4}
                        required={f.type === 'textarea' ? f.required : false}
                        placeholder={f.placeholder}
                        value={String(form[f.name] ?? '')}
                        onChange={(e) => setForm((p) => ({ ...p, [f.name]: e.target.value }))}
                        className="w-full bg-sheet border border-rule-strong px-3.5 py-2.5 text-sm focus:border-vermilion focus:outline-none"
                      />
                    </div>
                  )
                }
                return (
                  <div key={f.name}>
                    <label className="block font-mono text-[10px] uppercase tracking-[0.2em] text-graphite mb-1.5">
                      {f.label}
                    </label>
                    <input
                      type="text"
                      required={f.type === 'text' ? f.required : false}
                      placeholder={f.placeholder}
                      value={String(form[f.name] ?? '')}
                      onChange={(e) => setForm((p) => ({ ...p, [f.name]: e.target.value }))}
                      className={`w-full bg-sheet border border-rule-strong px-3.5 py-2.5 focus:border-vermilion focus:outline-none ${
                        f.type === 'url' ? 'font-mono text-xs' : 'text-sm'
                      }`}
                    />
                  </div>
                )
              })}

              <div className="pt-2 border-t border-rule">
                <label className="inline-flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.16em] text-ink cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(form.published)}
                    onChange={(e) => setForm((p) => ({ ...p, published: e.target.checked }))}
                    className="w-4 h-4 accent-[#d13b22]"
                  />
                  Published on public portfolio
                </label>
              </div>
            </div>

            <div className="sticky bottom-0 bg-sheet border-t border-rule px-6 py-4 flex items-center justify-end gap-3">
              <button
                type="button"
                disabled={saving}
                onClick={() => setDrawerOpen(false)}
                className="px-4 py-2.5 border border-rule-strong font-mono text-[10px] uppercase tracking-[0.18em] text-ink hover:bg-stone"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-ink text-paper font-mono text-[10px] uppercase tracking-[0.2em] hover:bg-vermilion transition-colors disabled:opacity-60"
              >
                {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                {editingId ? 'Save Changes' : `Create ${singularName}`}
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={`Delete ${singularName.toLowerCase()}?`}
        description={`"${String(deleteTarget?.[primaryField] ?? '')}" will be permanently removed from Neon PostgreSQL.`}
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void handleConfirmDelete()}
      />
    </div>
  )
}
