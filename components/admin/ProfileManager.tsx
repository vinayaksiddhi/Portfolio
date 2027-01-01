'use client'

import { useState, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2, Plus, Trash2 } from 'lucide-react'
import {
  updateProfileAction,
  createSocialLinkAction,
  updateSocialLinkAction,
  deleteSocialLinkAction,
  toggleSocialPublishedAction,
  reorderSocialLinksAction,
} from '@/actions/admin'
import type { PublicProfile } from '@/db/defaults'
import { useToast } from './ToastProvider'
import CollectionManager, { type ManagedRecord } from './CollectionManager'

export default function ProfileManager({
  initialProfile,
  initialSocials,
}: {
  initialProfile: PublicProfile
  initialSocials: ManagedRecord[]
}) {
  const router = useRouter()
  const { notify } = useToast()
  const [form, setForm] = useState<PublicProfile>(initialProfile)
  const [saving, setSaving] = useState(false)

  const handleSave = async (e: FormEvent) => {
    e.preventDefault()
    setSaving(true)
    const res = await updateProfileAction(form)
    setSaving(false)
    if (!res.ok) {
      notify(res.error, 'error')
      return
    }
    notify(res.message)
    router.refresh()
  }

  const updateSpec = (idx: number, key: 'label' | 'value', value: string) => {
    setForm((prev) => ({
      ...prev,
      specs: prev.specs.map((s, i) => (i === idx ? { ...s, [key]: value } : s)),
    }))
  }

  return (
    <div className="space-y-12">
      <form onSubmit={handleSave} className="space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-rule-strong">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-vermilion mb-2">
              Module 08 · Identity &amp; Copy
            </p>
            <h1 className="font-sans text-3xl md:text-4xl font-semibold tracking-[-0.03em] text-ink">
              Profile <span className="font-serif italic font-normal text-pencil">&amp; About</span>
            </h1>
          </div>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-6 py-3 bg-ink text-paper font-mono text-[11px] uppercase tracking-[0.2em] hover:bg-vermilion transition-colors disabled:opacity-60"
          >
            {saving && <Loader2 className="w-4 h-4 animate-spin" />}
            Save Profile
          </button>
        </div>

        {/* Hero */}
        <section className="bg-sheet border border-rule-strong p-6 space-y-5">
          <h2 className="font-mono text-[11px] uppercase tracking-[0.2em] text-vermilion border-b border-rule pb-3">
            Hero &amp; Availability
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block font-mono text-[10px] uppercase tracking-[0.18em] text-graphite mb-1">First Name</label>
              <input
                value={form.firstName}
                onChange={(e) => setForm((p) => ({ ...p, firstName: e.target.value }))}
                className="w-full bg-paper border border-rule-strong px-3 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block font-mono text-[10px] uppercase tracking-[0.18em] text-graphite mb-1">Last Name</label>
              <input
                value={form.lastName}
                onChange={(e) => setForm((p) => ({ ...p, lastName: e.target.value }))}
                className="w-full bg-paper border border-rule-strong px-3 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block font-mono text-[10px] uppercase tracking-[0.18em] text-graphite mb-1">Version Label</label>
              <input
                value={form.portfolioVersion}
                onChange={(e) => setForm((p) => ({ ...p, portfolioVersion: e.target.value }))}
                className="w-full bg-paper border border-rule-strong px-3 py-2.5 font-mono text-xs"
              />
            </div>
          </div>
          <div>
            <label className="block font-mono text-[10px] uppercase tracking-[0.18em] text-graphite mb-1">Tagline</label>
            <input
              value={form.tagline}
              onChange={(e) => setForm((p) => ({ ...p, tagline: e.target.value }))}
              className="w-full bg-paper border border-rule-strong px-3 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block font-mono text-[10px] uppercase tracking-[0.18em] text-graphite mb-1">Hero Index Card Statement</label>
            <textarea
              rows={2}
              value={form.heroStatement}
              onChange={(e) => setForm((p) => ({ ...p, heroStatement: e.target.value }))}
              className="w-full bg-paper border border-rule-strong px-3 py-2.5 text-sm"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
            <div>
              <label className="block font-mono text-[10px] uppercase tracking-[0.18em] text-graphite mb-1">Availability Text</label>
              <input
                value={form.availabilityLabel}
                onChange={(e) => setForm((p) => ({ ...p, availabilityLabel: e.target.value }))}
                className="w-full bg-paper border border-rule-strong px-3 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block font-mono text-[10px] uppercase tracking-[0.18em] text-graphite mb-1">College</label>
              <input
                value={form.college}
                onChange={(e) => setForm((p) => ({ ...p, college: e.target.value }))}
                className="w-full bg-paper border border-rule-strong px-3 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block font-mono text-[10px] uppercase tracking-[0.18em] text-graphite mb-1">Study</label>
              <input
                value={form.study}
                onChange={(e) => setForm((p) => ({ ...p, study: e.target.value }))}
                className="w-full bg-paper border border-rule-strong px-3 py-2.5 text-sm"
              />
            </div>
            <label className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] pb-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={form.isAvailable}
                onChange={(e) => setForm((p) => ({ ...p, isAvailable: e.target.checked }))}
                className="w-4 h-4 accent-[#1e5c42]"
              />
              Show green dot
            </label>
          </div>
        </section>

        {/* About */}
        <section className="bg-sheet border border-rule-strong p-6 space-y-5">
          <h2 className="font-mono text-[11px] uppercase tracking-[0.2em] text-vermilion border-b border-rule pb-3">
            About &amp; Specification Sheet
          </h2>
          <div>
            <label className="block font-mono text-[10px] uppercase tracking-[0.18em] text-graphite mb-1">Primary Paragraph</label>
            <textarea
              rows={2}
              value={form.bioPrimary}
              onChange={(e) => setForm((p) => ({ ...p, bioPrimary: e.target.value }))}
              className="w-full bg-paper border border-rule-strong px-3 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block font-mono text-[10px] uppercase tracking-[0.18em] text-graphite mb-1">Secondary Paragraph</label>
            <textarea
              rows={3}
              value={form.bioSecondary}
              onChange={(e) => setForm((p) => ({ ...p, bioSecondary: e.target.value }))}
              className="w-full bg-paper border border-rule-strong px-3 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block font-mono text-[10px] uppercase tracking-[0.18em] text-graphite mb-1">Editorial Margin Note</label>
            <input
              value={form.marginNote}
              onChange={(e) => setForm((p) => ({ ...p, marginNote: e.target.value }))}
              className="w-full bg-paper border border-rule-strong px-3 py-2.5 text-sm"
            />
          </div>

          <div className="space-y-3 pt-2">
            <div className="flex items-center justify-between">
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-graphite">
                Specification Rows
              </p>
              <button
                type="button"
                onClick={() =>
                  setForm((p) => ({ ...p, specs: [...p.specs, { label: '', value: '' }] }))
                }
                className="inline-flex items-center gap-1.5 px-3 py-1 border border-rule-strong font-mono text-[10px] uppercase tracking-[0.14em] hover:bg-ink hover:text-paper transition-colors"
              >
                <Plus className="w-3 h-3" /> Add Row
              </button>
            </div>
            {form.specs.map((spec, idx) => (
              <div key={idx} className="grid grid-cols-12 gap-2">
                <input
                  value={spec.label}
                  onChange={(e) => updateSpec(idx, 'label', e.target.value)}
                  placeholder="Label"
                  className="col-span-4 bg-paper border border-rule-strong px-3 py-2 font-mono text-xs"
                />
                <input
                  value={spec.value}
                  onChange={(e) => updateSpec(idx, 'value', e.target.value)}
                  placeholder="Value"
                  className="col-span-7 bg-paper border border-rule-strong px-3 py-2 text-sm"
                />
                <button
                  type="button"
                  onClick={() =>
                    setForm((p) => ({ ...p, specs: p.specs.filter((_, i) => i !== idx) }))
                  }
                  className="col-span-1 border border-rule-strong flex items-center justify-center text-vermilion hover:bg-vermilion hover:text-paper transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Beyond Code Narrative + Contact */}
        <section className="bg-sheet border border-rule-strong p-6 space-y-5">
          <h2 className="font-mono text-[11px] uppercase tracking-[0.2em] text-vermilion border-b border-rule pb-3">
            Beyond Code Copy &amp; Contact Details
          </h2>
          <div>
            <label className="block font-mono text-[10px] uppercase tracking-[0.18em] text-graphite mb-1">Beyond Code Quote</label>
            <textarea
              rows={2}
              value={form.beyondQuote}
              onChange={(e) => setForm((p) => ({ ...p, beyondQuote: e.target.value }))}
              className="w-full bg-paper border border-rule-strong px-3 py-2.5 text-sm"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-mono text-[10px] uppercase tracking-[0.18em] text-graphite mb-1">Learning Journey</label>
              <textarea
                rows={2}
                value={form.beyondJourney}
                onChange={(e) => setForm((p) => ({ ...p, beyondJourney: e.target.value }))}
                className="w-full bg-paper border border-rule-strong px-3 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block font-mono text-[10px] uppercase tracking-[0.18em] text-graphite mb-1">Currently Exploring</label>
              <textarea
                rows={2}
                value={form.beyondExploring}
                onChange={(e) => setForm((p) => ({ ...p, beyondExploring: e.target.value }))}
                className="w-full bg-paper border border-rule-strong px-3 py-2.5 text-sm"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block font-mono text-[10px] uppercase tracking-[0.18em] text-graphite mb-1">Public Email</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                className="w-full bg-paper border border-rule-strong px-3 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block font-mono text-[10px] uppercase tracking-[0.18em] text-graphite mb-1">Phone</label>
              <input
                value={form.phone}
                onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                className="w-full bg-paper border border-rule-strong px-3 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block font-mono text-[10px] uppercase tracking-[0.18em] text-graphite mb-1">City Label</label>
              <input
                value={form.cityLabel}
                onChange={(e) => setForm((p) => ({ ...p, cityLabel: e.target.value }))}
                className="w-full bg-paper border border-rule-strong px-3 py-2.5 text-sm"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block font-mono text-[10px] uppercase tracking-[0.18em] text-graphite mb-1">Location (Full)</label>
              <input
                value={form.location}
                onChange={(e) => setForm((p) => ({ ...p, location: e.target.value }))}
                className="w-full bg-paper border border-rule-strong px-3 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block font-mono text-[10px] uppercase tracking-[0.18em] text-graphite mb-1">Coordinates</label>
              <input
                value={form.coordinates}
                onChange={(e) => setForm((p) => ({ ...p, coordinates: e.target.value }))}
                className="w-full bg-paper border border-rule-strong px-3 py-2.5 font-mono text-xs"
              />
            </div>
            <div>
              <label className="block font-mono text-[10px] uppercase tracking-[0.18em] text-graphite mb-1">Current Role Badge</label>
              <input
                value={form.currentRole}
                onChange={(e) => setForm((p) => ({ ...p, currentRole: e.target.value }))}
                className="w-full bg-paper border border-rule-strong px-3 py-2.5 text-sm"
              />
            </div>
          </div>
        </section>
      </form>

      {/* Social Links Manager */}
      <CollectionManager
        moduleLabel="Module 08B · External Channels"
        title="Social Links"
        subtitle="Displayed in the Contact section and Table of Contents overlay."
        singularName="Link"
        primaryField="title"
        secondaryField="handle"
        badgeField="category"
        initialItems={initialSocials}
        defaults={{ title: '', handle: '', url: '', category: 'Social' }}
        fields={[
          { name: 'title', label: 'Platform Name *', type: 'text', required: true, placeholder: 'GitHub' },
          { name: 'handle', label: 'Display Handle *', type: 'text', required: true, placeholder: 'github.com/vinayaksiddhi' },
          { name: 'url', label: 'URL *', type: 'url', required: true, placeholder: 'https://github.com/...' },
          { name: 'category', label: 'Category', type: 'text', placeholder: 'Social' },
        ]}
        onCreate={createSocialLinkAction}
        onUpdate={updateSocialLinkAction}
        onDelete={deleteSocialLinkAction}
        onTogglePublished={toggleSocialPublishedAction}
        onReorder={reorderSocialLinksAction}
      />
    </div>
  )
}
