'use client'

import { motion } from 'framer-motion'

export default function SectionLabel({ number, label, dark = false, note }) {
  return (
    <div className="mb-10 md:mb-14">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-3">
        <div
          className={`flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.22em] ${
            dark ? 'text-paper/75' : 'text-graphite'
          }`}
        >
          <span className="text-vermilion font-medium">{number}</span>
          <span className={dark ? 'text-paper/30' : 'text-pencil'}>/ 10</span>
          <span className={dark ? 'text-paper/30' : 'text-pencil'}>—</span>
          <span>{label}</span>
        </div>
        {note && (
          <span
            className={`font-mono text-[10px] uppercase tracking-[0.2em] ${
              dark ? 'text-paper/45' : 'text-pencil'
            }`}
          >
            {note}
          </span>
        )}
      </div>
      <div className={`w-full h-[1px] overflow-hidden ${dark ? 'bg-rule-light' : 'bg-rule'}`}>
        <motion.div
          className={`h-full origin-left ${dark ? 'bg-paper/45' : 'bg-ink/40'}`}
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
        />
      </div>
    </div>
  )
}
