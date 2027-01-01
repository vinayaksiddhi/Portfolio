'use client'

import { useState, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ExternalLink, Loader2 } from 'lucide-react'
import { saveJournalRecapSettingsAction } from '@/actions/journal'
import { useToast } from '../ToastProvider'
import ImageUploader from '../ImageUploader'

interface RecapSettingRow {
  year: number
  coverImage: string | null
  intro: string
  closingMessage: string
  featuredPhotoIds: string[]
  featuredTravelIds: string[]
  featuredBlogIds: string[]
  featuredLifeIds: string[]
  visible: boolean
}

export default function RecapsManager({
  years,
  settings,
  photos,
  travels,
  blogs,
  life,
}: {
  years: number[]
  settings: RecapSettingRow[]
  photos: { id: string; title: string; imageUrl: string; year: number }[]
  travels: { id: string; title: string; year: number }[]
  blogs: { id: string; title: string; year: number }[]
  life: { id: string; title: string; year: number }[]
}) {
  const router = useRouter()
  const { notify } = useToast()
  const [selectedYear, setSelectedYear] = useState<number>(years[0] ?? new Date().getFullYear())
  const [saving, setSaving] = useState(false)

  const existing = settings.find((s) => s.year === selectedYear)
  const [form, setForm] = useState<RecapSettingRow>({
    year: selectedYear,
    coverImage: existing?.coverImage || '',
    intro: existing?.intro || '',
    closingMessage: existing?.closingMessage || '',
    featuredPhotoIds: existing?.featuredPhotoIds || [],
    featuredTravelIds: existing?.featuredTravelIds || [],
    featuredBlogIds: existing?.featuredBlogIds || [],
    featuredLifeIds: existing?.featuredLifeIds || [],
    visible: existing ? existing.visible : true,
  })

  const selectYear = (yr: number) => {
    setSelectedYear(yr)
    const found = settings.find((s) => s.year === yr)
    setForm({
      year: yr,
      coverImage: found?.coverImage || '',
      intro: found?.intro || '',
      closingMessage: found?.closingMessage || '',
      featuredPhotoIds: found?.featuredPhotoIds || [],
      featuredTravelIds: found?.featuredTravelIds || [],
      featuredBlogIds: found?.featuredBlogIds || [],
      featuredLifeIds: found?.featuredLifeIds || [],
      visible: found ? found.visible : true,
    })
  }

  const toggleId = (
    key: 'featuredPhotoIds' | 'featuredTravelIds' | 'featuredBlogIds' | 'featuredLifeIds',
    id: string
  ) => {
    setForm((prev) => ({
      ...prev,
      [key]: prev[key].includes(id) ? prev[key].filter((x) => x !== id) : [...prev[key], id],
    }))
  }

  const handleSave = async (e: FormEvent) => {
    e.preventDefault()
    setSaving(true)
    const res = await saveJournalRecapSettingsAction({
      ...form,
      year: selectedYear,
      coverImage: form.coverImage || null,
    })
    setSaving(false)
    if (!res.ok) {
      notify(res.error || 'Could not save recap settings.', 'error')
      return
    }
    notify(res.message || 'Saved.')
    router.refresh()
  }

  const yearPhotos = photos.filter((p) => p.year === selectedYear)
  const yearTravels = travels.filter((t) => t.year === selectedYear)
  const yearBlogs = blogs.filter((b) => b.year === selectedYear)
  const yearLife = life.filter((l) => l.year === selectedYear)

  return (
    <div className="space-y-6">
      <div className="pb-6 border-b border-rule-strong flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-vermilion mb-2">
            The Journal · Automatic Yearbooks
          </p>
          <h1 className="font-sans text-3xl md:text-4xl font-semibold tracking-[-0.03em]">
            Yearly Recaps
          </h1>
          <p className="font-sans text-sm text-graphite mt-1">
            Statistics and Jan–Dec timelines are always calculated live from published Neon records.
          </p>
        </div>
        {years.length > 0 && (
          <div className="flex flex-wrap gap-2">
            <Link
              href={`/journal/${selectedYear}`}
              target="_blank"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-rule-strong bg-sheet font-mono text-[10px] uppercase tracking-[0.16em] hover:bg-stone"
            >
              Archive <ExternalLink className="w-3 h-3" />
            </Link>
            <Link
              href={`/journal/${selectedYear}/recap`}
              target="_blank"
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-ink text-paper font-mono text-[10px] uppercase tracking-[0.16em] hover:bg-vermilion"
            >
              Preview Recap <ExternalLink className="w-3 h-3" />
            </Link>
          </div>
        )}
      </div>

      {years.length === 0 ? (
        <div className="border border-dashed border-rule-strong bg-sheet p-12 text-center">
          <p className="font-serif italic text-2xl mb-2">No published years detected yet.</p>
          <p className="font-sans text-sm text-graphite">
            Publish your first photograph, travel diary, blog, or life moment — its year will appear
            here automatically with zero manual setup.
          </p>
        </div>
      ) : (
        <>
          <div className="flex flex-wrap gap-2">
            {years.map((yr) => (
              <button
                key={yr}
                type="button"
                onClick={() => selectYear(yr)}
                className={`px-4 py-2 font-mono text-xs border transition-colors ${
                  selectedYear === yr
                    ? 'bg-ink text-paper border-ink'
                    : 'bg-sheet border-rule-strong text-graphite hover:text-ink'
                }`}
              >
                {yr}
              </button>
            ))}
          </div>

          <form onSubmit={handleSave} className="bg-sheet border border-rule-strong p-6 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-rule pb-4">
              <h2 className="font-sans text-2xl font-semibold">{selectedYear} Recap Editorial Controls</h2>
              <label className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em]">
                <input
                  type="checkbox"
                  checked={form.visible}
                  onChange={(e) => setForm((p) => ({ ...p, visible: e.target.checked }))}
                  className="w-4 h-4 accent-[#1e5c42]"
                />
                Publicly Visible
              </label>
            </div>

            <ImageUploader
              label="Recap Cover Photograph"
              folder="journal-recaps"
              value={form.coverImage || ''}
              onChange={(url) => setForm((p) => ({ ...p, coverImage: url }))}
            />

            <div>
              <label className="block font-mono text-[10px] uppercase tracking-[0.18em] text-graphite mb-1">
                Editorial Introduction
              </label>
              <textarea
                rows={3}
                value={form.intro}
                onChange={(e) => setForm((p) => ({ ...p, intro: e.target.value }))}
                placeholder={`Optional opening reflection for ${selectedYear}...`}
                className="w-full bg-paper border border-rule-strong px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="block font-mono text-[10px] uppercase tracking-[0.18em] text-graphite mb-1">
                Closing Message
              </label>
              <textarea
                rows={2}
                value={form.closingMessage}
                onChange={(e) => setForm((p) => ({ ...p, closingMessage: e.target.value }))}
                placeholder="Optional closing note for the bottom of the recap..."
                className="w-full bg-paper border border-rule-strong px-3.5 py-2.5 text-sm"
              />
            </div>

            {yearPhotos.length > 0 && (
              <div className="space-y-2">
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-graphite">
                  Featured Photographs ({form.featuredPhotoIds.length} selected)
                </p>
                <div className="flex flex-wrap gap-2">
                  {yearPhotos.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => toggleId('featuredPhotoIds', p.id)}
                      className={`px-3 py-1.5 font-mono text-[10px] border transition-colors ${
                        form.featuredPhotoIds.includes(p.id)
                          ? 'bg-ink text-paper border-ink'
                          : 'bg-paper border-rule-strong text-graphite'
                      }`}
                    >
                      {p.title}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {yearTravels.length > 0 && (
              <div className="space-y-2">
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-graphite">
                  Featured Travel Stories
                </p>
                <div className="flex flex-wrap gap-2">
                  {yearTravels.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => toggleId('featuredTravelIds', t.id)}
                      className={`px-3 py-1.5 font-mono text-[10px] border ${
                        form.featuredTravelIds.includes(t.id)
                          ? 'bg-forest text-paper border-forest'
                          : 'bg-paper border-rule-strong text-graphite'
                      }`}
                    >
                      {t.title}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {yearBlogs.length > 0 && (
              <div className="space-y-2">
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-graphite">
                  Featured Blogs
                </p>
                <div className="flex flex-wrap gap-2">
                  {yearBlogs.map((b) => (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => toggleId('featuredBlogIds', b.id)}
                      className={`px-3 py-1.5 font-mono text-[10px] border ${
                        form.featuredBlogIds.includes(b.id)
                          ? 'bg-cobalt text-paper border-cobalt'
                          : 'bg-paper border-rule-strong text-graphite'
                      }`}
                    >
                      {b.title}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {yearLife.length > 0 && (
              <div className="space-y-2">
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-graphite">
                  Featured Life Lately Moments
                </p>
                <div className="flex flex-wrap gap-2">
                  {yearLife.map((l) => (
                    <button
                      key={l.id}
                      type="button"
                      onClick={() => toggleId('featuredLifeIds', l.id)}
                      className={`px-3 py-1.5 font-mono text-[10px] border ${
                        form.featuredLifeIds.includes(l.id)
                          ? 'bg-vermilion text-paper border-vermilion'
                          : 'bg-paper border-rule-strong text-graphite'
                      }`}
                    >
                      {l.title}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="pt-4 border-t border-rule flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 px-6 py-3 bg-ink text-paper font-mono text-[10px] uppercase tracking-[0.2em] hover:bg-vermilion disabled:opacity-60"
              >
                {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                Save {selectedYear} Recap Settings
              </button>
            </div>
          </form>
        </>
      )}
    </div>
  )
}
