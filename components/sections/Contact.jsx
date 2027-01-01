'use client'

import { useContext, useState } from 'react'
import { motion } from 'framer-motion'
import SectionLabel from '../ui/SectionLabel'
import MagneticButton from '../ui/MagneticButton'
import { SmoothScrollContext } from '../providers/SmoothScrollProvider'

const DEFAULT_EMAIL = 'siddhiv171@gmail.com'
const DEFAULT_PHONE = '+91 8809646485'

const DEFAULT_SOCIALS = [
  {
    code: '01',
    name: 'LinkedIn',
    handle: 'in/siddhi-vinayak-86784a386',
    href: 'https://www.linkedin.com/in/siddhi-vinayak-86784a386/',
  },
  {
    code: '02',
    name: 'GitHub',
    handle: 'github.com/vinayaksiddhi',
    href: 'https://github.com/vinayaksiddhi',
  },
  {
    code: '03',
    name: 'Instagram',
    handle: '@siddhi.vinayakk',
    href: 'https://www.instagram.com/siddhi.vinayakk/',
  },
]

export default function Contact({ profile, socials: propSocials }) {
  const EMAIL = profile?.email ?? DEFAULT_EMAIL
  const PHONE = profile?.phone ?? DEFAULT_PHONE
  const CITY = profile?.cityLabel ?? 'Bengaluru, India'
  const telHref = `tel:${PHONE.replace(/\s+/g, '')}`
  const SOCIALS = propSocials?.length
    ? propSocials.map((s, idx) => ({
        code: s.displayCode || String(idx + 1).padStart(2, '0'),
        name: s.title,
        handle: s.handle,
        href: s.url,
      }))
    : DEFAULT_SOCIALS
  const { scrollTo } = useContext(SmoothScrollContext)
  const [copied, setCopied] = useState('')
  const [subject, setSubject] = useState('')
  const [message, setMessage] = useState('')

  const copyText = async (value, key) => {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(key)
      setTimeout(() => setCopied(''), 2000)
    } catch {
      setCopied('')
    }
  }

  const handleCompose = (e) => {
    e.preventDefault()
    const mailSubject = encodeURIComponent(subject.trim() || 'Hello from your portfolio')
    const mailBody = encodeURIComponent(
      message.trim() || 'Hi Siddhi,\n\nI came across your portfolio and would love to connect.'
    )
    window.location.href = `mailto:${EMAIL}?subject=${mailSubject}&body=${mailBody}`
  }

  return (
    <section
      id="contact"
      className="relative pt-20 md:pt-32 pb-12 px-5 md:px-10 bg-stone/60"
    >
      <div className="max-w-[1440px] mx-auto">
        <SectionLabel number="10" label="Contact" note="Open Channel" />

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
          className="mb-16 md:mb-20"
        >
          <h2 className="font-sans text-[clamp(2.8rem,7.8vw,7.4rem)] font-medium leading-[0.9] tracking-[-0.045em] text-ink">
            Let&apos;s build
            <br />
            <span className="font-serif italic font-normal text-vermilion">
              something sharp.
            </span>
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 mb-20">
          {/* Left Direct Channels + Social Index */}
          <div className="lg:col-span-6 space-y-10">
            <div className="border-t border-rule-strong divide-y divide-rule">
              {/* Email Row */}
              <div className="py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-pencil block mb-1">
                    Email
                  </span>
                  <a
                    href={`mailto:${EMAIL}`}
                    className="font-sans text-xl md:text-2xl font-medium text-ink hover:text-vermilion transition-colors break-all"
                  >
                    {EMAIL}
                  </a>
                </div>
                <button
                  type="button"
                  suppressHydrationWarning
                  onClick={() => copyText(EMAIL, 'email')}
                  data-cursor="COPY"
                  className="self-start sm:self-center px-3.5 py-2 border border-rule-strong font-mono text-[10px] uppercase tracking-[0.2em] text-ink hover:bg-ink hover:text-paper transition-colors shrink-0"
                >
                  {copied === 'email' ? 'Copied ✓' : 'Copy'}
                </button>
              </div>

              {/* Phone Row */}
              <div className="py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-pencil block mb-1">
                    Phone
                  </span>
                  <a
                    href={telHref}
                    className="font-sans text-xl md:text-2xl font-medium text-ink hover:text-vermilion transition-colors"
                  >
                    {PHONE}
                  </a>
                </div>
                <button
                  type="button"
                  suppressHydrationWarning
                  onClick={() => copyText(PHONE, 'phone')}
                  data-cursor="COPY"
                  className="self-start sm:self-center px-3.5 py-2 border border-rule-strong font-mono text-[10px] uppercase tracking-[0.2em] text-ink hover:bg-ink hover:text-paper transition-colors shrink-0"
                >
                  {copied === 'phone' ? 'Copied ✓' : 'Copy'}
                </button>
              </div>

              {/* Location Row */}
              <div className="py-6">
                <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-pencil block mb-1">
                  Location
                </span>
                <span className="font-sans text-xl md:text-2xl font-medium text-ink">
                  {CITY}
                </span>
              </div>
            </div>

            {/* Social Index */}
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-pencil mb-4">
                Social Profiles
              </p>
              <div className="divide-y divide-rule border-y border-rule">
                {SOCIALS.map((s) => (
                  <a
                    key={s.code}
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-cursor="OPEN ↗"
                    className="group py-4 flex items-center justify-between gap-4 hover:pl-2 transition-all"
                  >
                    <div className="flex items-baseline gap-4 min-w-0">
                      <span className="font-mono text-[10px] text-vermilion">{s.code}</span>
                      <span className="font-sans text-lg font-medium text-ink group-hover:text-vermilion transition-colors">
                        {s.name}
                      </span>
                      <span className="font-mono text-[11px] text-pencil truncate hidden sm:inline">
                        {s.handle}
                      </span>
                    </div>
                    <span className="font-mono text-xs text-ink group-hover:text-vermilion transition-colors">
                      ↗
                    </span>
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Right Quick Note Composer (opens real mailto: client-side) */}
          <div className="lg:col-span-6">
            <form
              onSubmit={handleCompose}
              className="bg-sheet border border-rule-strong p-6 md:p-10 flex flex-col gap-6"
            >
              <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.22em] text-pencil pb-4 border-b border-rule">
                <span>Quick Note</span>
                <span>Opens Email Client</span>
              </div>

              <div>
                <label
                  htmlFor="contact-subject"
                  className="block font-mono text-[10px] uppercase tracking-[0.2em] text-graphite mb-2"
                >
                  Subject
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  suppressHydrationWarning
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Internship / Collaboration / Project chat"
                  className="w-full bg-paper border border-rule-strong px-4 py-3 font-sans text-sm text-ink placeholder:text-pencil/70 focus:border-vermilion focus:outline-none transition-colors"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block font-mono text-[10px] uppercase tracking-[0.2em] text-graphite mb-2"
                >
                  Message
                </label>
                <textarea
                  id="contact-message"
                  rows={5}
                  suppressHydrationWarning
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell me what you're building or how I can help..."
                  className="w-full bg-paper border border-rule-strong px-4 py-3 font-sans text-sm text-ink placeholder:text-pencil/70 focus:border-vermilion focus:outline-none transition-colors resize-none"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                <MagneticButton type="submit" variant="primary" data-cursor="SEND">
                  Draft Email ↗
                </MagneticButton>
                <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-pencil">
                  Direct to {EMAIL}
                </span>
              </div>
            </form>
          </div>
        </div>

        {/* Archival Footer */}
        <footer className="pt-8 border-t border-rule-strong flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 font-mono text-[10px] uppercase tracking-[0.2em] text-graphite">
          <p>&copy; 2026 Siddhi Vinayak · Portfolio Index Ver. 02</p>
          <div className="flex items-center gap-6">
            <span className="text-pencil">{profile?.location ?? 'Bengaluru, Karnataka'}</span>
            <button
              type="button"
              suppressHydrationWarning
              onClick={() => scrollTo('#hero')}
              className="text-ink hover:text-vermilion transition-colors"
            >
              Back to top ↑
            </button>
          </div>
        </footer>
      </div>
    </section>
  )
}
