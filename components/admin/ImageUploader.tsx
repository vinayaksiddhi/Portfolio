'use client'

import { useRef, useState } from 'react'
import { Upload, Trash2, Loader2, Image as ImageIcon } from 'lucide-react'
import { useToast } from './ToastProvider'

export type UploadFolder =
  | 'projects'
  | 'gallery'
  | 'certifications'
  | 'achievements'
  | 'beyond'
  | 'journal-photos'
  | 'journal-albums'
  | 'journal-travel'
  | 'journal-blogs'
  | 'journal-life'
  | 'journal-recaps'

interface ImageUploaderProps {
  label: string
  folder: UploadFolder
  value: string
  onChange: (url: string) => void
  hint?: string
}

const MAX_BYTES = 5 * 1024 * 1024
const ACCEPTED = ['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif']

export default function ImageUploader({
  label,
  folder,
  value,
  onChange,
  hint,
}: ImageUploaderProps) {
  const { notify } = useToast()
  const inputRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)

  const handleFile = async (file: File) => {
    if (!ACCEPTED.includes(file.type)) {
      notify('Unsupported file type. Use JPEG, PNG, WebP, AVIF, or GIF.', 'error')
      return
    }
    if (file.size > MAX_BYTES) {
      notify('Image must be 5 MB or smaller.', 'error')
      return
    }

    setUploading(true)
    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('folder', folder)

      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      })
      const data = await res.json()
      if (!res.ok) {
        notify(data.error || 'Image upload failed.', 'error')
        return
      }
      onChange(data.url)
      notify('Image uploaded to Vercel Blob.')
    } catch {
      notify('Network error during upload.', 'error')
    } finally {
      setUploading(false)
      if (inputRef.current) inputRef.current.value = ''
    }
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="font-mono text-[10px] uppercase tracking-[0.2em] text-graphite">
          {label}
        </label>
        {hint && <span className="font-mono text-[10px] text-pencil">{hint}</span>}
      </div>

      <div className="border border-rule-strong bg-paper p-3 flex flex-col sm:flex-row gap-4 items-start sm:items-center">
        <div className="w-full sm:w-32 aspect-[16/10] bg-stone border border-rule overflow-hidden flex items-center justify-center shrink-0">
          {value ? (
            // eslint-disable-next-line @next/next/no-img-element -- Live preview supports arbitrary uploaded/local/external URLs
            <img src={value} alt={label} className="w-full h-full object-cover" />
          ) : (
            <ImageIcon className="w-5 h-5 text-pencil" />
          )}
        </div>

        <div className="flex-1 w-full space-y-2.5">
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="/images/project.jpg or https://..."
            className="w-full bg-sheet border border-rule-strong px-3 py-2 font-mono text-xs text-ink placeholder:text-pencil/70 focus:border-vermilion focus:outline-none"
          />

          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={inputRef}
              type="file"
              accept={ACCEPTED.join(',')}
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0]
                if (file) void handleFile(file)
              }}
            />
            <button
              type="button"
              disabled={uploading}
              onClick={() => inputRef.current?.click()}
              className="inline-flex items-center gap-2 px-3 py-1.5 bg-ink text-paper font-mono text-[10px] uppercase tracking-[0.16em] hover:bg-vermilion transition-colors disabled:opacity-60"
            >
              {uploading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Upload className="w-3.5 h-3.5" />
              )}
              {uploading ? 'Uploading…' : value ? 'Replace File' : 'Upload Image'}
            </button>

            {value && (
              <button
                type="button"
                onClick={() => onChange('')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-rule-strong text-graphite font-mono text-[10px] uppercase tracking-[0.16em] hover:border-vermilion hover:text-vermilion transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Clear
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
