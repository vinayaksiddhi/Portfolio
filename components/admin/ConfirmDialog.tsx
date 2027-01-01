'use client'

import { useEffect } from 'react'
import { Loader2, AlertTriangle } from 'lucide-react'

interface ConfirmDialogProps {
  open: boolean
  title: string
  description: string
  confirmLabel?: string
  loading?: boolean
  onCancel: () => void
  onConfirm: () => void
}

export default function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = 'Delete permanently',
  loading = false,
  onCancel,
  onConfirm,
}: ConfirmDialogProps) {
  useEffect(() => {
    if (!open) return undefined
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !loading) onCancel()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, loading, onCancel])

  if (!open) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
      className="fixed inset-0 z-[260] bg-ink/65 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={() => !loading && onCancel()}
    >
      <div
        className="bg-paper border border-rule-strong max-w-md w-full p-6 md:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2.5 text-vermilion font-mono text-[10px] uppercase tracking-[0.2em] mb-3">
          <AlertTriangle className="w-4 h-4" />
          <span>Confirm Action</span>
        </div>
        <h3
          id="confirm-dialog-title"
          className="font-sans text-xl font-semibold tracking-[-0.02em] text-ink mb-2"
        >
          {title}
        </h3>
        <p className="font-sans text-sm text-graphite leading-relaxed mb-6">{description}</p>
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-rule">
          <button
            type="button"
            disabled={loading}
            onClick={onCancel}
            className="px-4 py-2 border border-rule-strong font-mono text-[10px] uppercase tracking-[0.18em] text-ink hover:bg-stone transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={onConfirm}
            className="inline-flex items-center gap-2 px-4 py-2 bg-vermilion text-paper font-mono text-[10px] uppercase tracking-[0.18em] hover:bg-ink transition-colors disabled:opacity-60"
          >
            {loading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}
