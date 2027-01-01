'use client'

import { motion } from 'framer-motion'
import SectionLabel from '../ui/SectionLabel'

const defaultSpecs = [
  { label: 'Location', value: 'Bengaluru, Karnataka' },
  { label: 'Degree', value: 'B.Tech CSE · BMSIT&M · 2025–2029' },
  { label: 'Focus', value: 'Full-Stack · Backend · Blockchain / Web3' },
  { label: 'Languages', value: 'English · Hindi · Spanish' },
  { label: 'Certification', value: 'AI Workshop · Apr 2026 (CertoMeter)' },
  { label: 'Communities', value: 'PALS Technical Team · IEEE CIS (VOLCOM)' },
  { label: 'Open to', value: 'Internships · Collabs' },
]

export default function About({ profile }) {
  const specs = profile?.specs?.length ? profile.specs : defaultSpecs
  const bioPrimary =
    profile?.bioPrimary ??
    "I'm a Computer Science and Engineering student at BMS Institute of Technology and Management, Bengaluru, focused on full-stack development and backend architecture."
  const bioSecondary =
    profile?.bioSecondary ??
    'I build practical web systems — real-time jury evaluation platforms, blockchain document verification, alumni networking, and full-stack coordination apps.'
  const marginNote =
    profile?.marginNote ??
    'Curious about how systems think, obsessed with how interfaces feel.'
  return (
    <section
      id="about"
      className="relative py-20 md:py-32 px-5 md:px-10 bg-paper border-b border-rule"
    >
      <div className="max-w-[1440px] mx-auto">
        <SectionLabel number="02" label="About" note="Dossier · Profile" />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-start">
          {/* Left Manifesto */}
          <motion.div
            className="lg:col-span-7"
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
          >
            <h2 className="font-sans text-[clamp(2.2rem,5vw,4.5rem)] font-medium leading-[1.02] tracking-[-0.035em] text-ink mb-8">
              Building foundations,
              <br />
              <span className="font-serif italic font-normal text-vermilion">
                one deliberate frame
              </span>{' '}
              at a time.
            </h2>

            <div className="space-y-5 max-w-2xl text-graphite text-base md:text-lg leading-[1.7] font-sans">
              <p>{bioPrimary}</p>
              <p>{bioSecondary}</p>
            </div>

            {/* Playful editorial aside inspired by tactile desk portfolios */}
            <div className="mt-10 inline-flex items-start gap-4 bg-stone border border-rule p-5 max-w-md -rotate-1 hover:rotate-0 transition-transform duration-300">
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-vermilion shrink-0 mt-0.5">
                Note
              </span>
              <p className="font-serif italic text-lg leading-snug text-ink">
                “{marginNote}”
              </p>
            </div>
          </motion.div>

          {/* Right Specification Ledger */}
          <motion.div
            className="lg:col-span-5"
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.75, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="bg-sheet border border-rule-strong">
              <div className="flex items-center justify-between px-5 py-3.5 border-b border-rule bg-stone/60 font-mono text-[10px] uppercase tracking-[0.22em] text-graphite">
                <span>Specification Sheet</span>
                <span>Ref. SV–02</span>
              </div>
              <dl className="divide-y divide-rule">
                {specs.map((d, i) => (
                  <motion.div
                    key={`${d.label}-${i}`}
                    className="grid grid-cols-12 gap-3 px-5 py-4 items-baseline hover:bg-stone/40 transition-colors"
                    initial={{ opacity: 0, x: 10 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.05 * i, duration: 0.45 }}
                  >
                    <dt className="col-span-4 font-mono text-[10px] uppercase tracking-[0.18em] text-pencil">
                      {d.label}
                    </dt>
                    <dd className="col-span-8 font-sans text-sm md:text-[15px] text-ink font-medium">
                      {d.value}
                    </dd>
                  </motion.div>
                ))}
              </dl>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
