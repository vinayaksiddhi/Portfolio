'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Eye, EyeOff, Trash2, ExternalLink } from 'lucide-react'
import {
  deleteJournalBlogAction,
  deleteJournalLifeAction,
  deleteJournalPhotoAction,
  deleteJournalTravelAction,
  toggleJournalBlogPublishedAction,
  toggleJournalLifePublishedAction,
  toggleJournalPhotoPublishedAction,
  toggleJournalTravelPublishedAction,
} from '@/actions/journal'
import { useToast } from '../ToastProvider'
import ConfirmDialog from '../ConfirmDialog'

export interface UnifiedEntryRow {
  id: string
  kind: 'photo' | 'travel' | 'blog' | 'life'
  kindLabel: string
  title: string
  subtitle: string
  published: boolean
  featured: boolean
  year: number
  publishedAt: string
  imageUrl: string | null
  editHref: string
  publicHref: string
}

export default function AllEntriesManager({ initialEntries }: { initialEntries: UnifiedEntryRow[] }) {
  const router = useRouter()
  const { notify } = useToast()
  const [entries, setEntries] = useState(initialEntries)
  const [filter, setFilter] = useState<'all' | 'photo' | 'travel' | 'blog' | 'life'>('all')
  const [deleteTarget, setDeleteTarget] = useState<UnifiedEntryRow | null>(null)
  const [deleting, setDeleting] = useState(false)

  const filtered = filter === 'all' ? entries : entries.filter((e) => e.kind === filter)

  const togglePub = async (row: UnifiedEntryRow) => {
    const next = !row.published
    const fn =
      row.kind === 'photo'
        ? toggleJournalPhotoPublishedAction
        : row.kind === 'travel'
        ? toggleJournalTravelPublishedAction
        : row.kind === 'blog'
        ? toggleJournalBlogPublishedAction
        : toggleJournalLifePublishedAction
    const res = await fn(row.id, next)
    if (!res.ok) {
      notify(res.error || 'Failed.', 'error')
      return
    }
    setEntries((prev) =>
      prev.map((x) => (x.id === row.id && x.kind === row.kind ? { ...x, published: next } : x))
    )
    notify(res.message || 'Updated.')
    router.refresh()
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    const fn =
      deleteTarget.kind === 'photo'
        ? deleteJournalPhotoAction
        : deleteTarget.kind === 'travel'
        ? deleteJournalTravelAction
        : deleteTarget.kind === 'blog'
        ? deleteJournalBlogAction
        : deleteJournalLifeAction
    const res = await fn(deleteTarget.id)
    setDeleting(false)
    if (!res.ok) {
      notify(res.error || 'Delete failed.', 'error')
      return
    }
    setEntries((prev) =>
      prev.filter((x) => !(x.id === deleteTarget.id && x.kind === deleteTarget.kind))
    )
    setDeleteTarget(null)
    notify(res.message || 'Deleted.')
    router.refresh()
  }

  return (
    <div className="space-y-6">
      <div className="pb-6 border-b border-rule-strong">
        <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-vermilion mb-2">
          The Journal · Unified Index
        </p>
        <h1 className="font-sans text-3xl md:text-4xl font-semibold tracking-[-0.03em]">
          All Entries <span className="font-serif italic font-normal text-pencil">({entries.length})</span>
        </h1>
      </div>

      <div className="flex flex-wrap gap-2">
        {(['all', 'photo', 'travel', 'blog', 'life'] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setFilter(tab)}
            className={`px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] border ${
              filter === tab
                ? 'bg-ink text-paper border-ink'
                : 'bg-sheet border-rule-strong text-graphite hover:text-ink'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="border border-dashed border-rule-strong bg-sheet p-12 text-center">
          <p className="font-serif italic text-2xl">No journal entries in this view.</p>
        </div>
      ) : (
        <div className="border border-rule-strong bg-sheet divide-y divide-rule">
          {filtered.map((row) => (
            <div
              key={`${row.kind}-${row.id}`}
              className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-[9px] uppercase tracking-[0.16em] px-2 py-0.5 bg-paper border border-rule-strong text-graphite">
                    {row.kindLabel}
                  </span>
                  <h2 className="font-sans text-base font-medium truncate">{row.title}</h2>
                  <span
                    className={`font-mono text-[9px] uppercase px-2 py-0.5 border ${
                      row.published ? 'border-forest text-forest' : 'border-pencil text-pencil'
                    }`}
                  >
                    {row.published ? 'Published' : 'Draft'}
                  </span>
                </div>
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-pencil">
                  {row.year} · {row.subtitle || row.publishedAt.slice(0, 10)}
                </p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => void togglePub(row)}
                  className="p-2 border border-rule-strong hover:bg-ink hover:text-paper"
                  title={row.published ? 'Unpublish' : 'Publish'}
                >
                  {row.published ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
                <Link
                  href={row.editHref}
                  className="px-3 py-2 border border-rule-strong font-mono text-[10px] uppercase hover:bg-ink hover:text-paper"
                >
                  Manage
                </Link>
                {row.published && (
                  <Link
                    href={row.publicHref}
                    target="_blank"
                    className="p-2 border border-rule-strong hover:border-cobalt hover:text-cobalt"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </Link>
                )}
                <button
                  type="button"
                  onClick={() => setDeleteTarget(row)}
                  className="p-2 border border-rule-strong text-vermilion hover:bg-vermilion hover:text-paper"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={`Delete "${deleteTarget?.title ?? ''}"?`}
        description="This permanently removes the entry from Neon PostgreSQL."
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void handleDelete()}
      />
    </div>
  )
}
