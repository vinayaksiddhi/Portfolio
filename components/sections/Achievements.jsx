'use client'

import { motion } from 'framer-motion'
import SectionLabel from '../ui/SectionLabel'

export default function Achievements({ achievements = [] }) {
  return (
    <section
      id="achievements"
      className="relative py-20 md:py-32 px-5 md:px-10 bg-paper border-b border-rule"
    >
      <div className="max-w-[1440px] mx-auto">
        <SectionLabel number="06" label="Achievements" note="Milestones Log" />

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
          <h2 className="font-sans text-[clamp(2.2rem,5vw,4.5rem)] font-medium leading-[1.02] tracking-[-0.035em] text-ink">
            Marks &amp; <span className="font-serif italic font-normal text-vermilion">milestones.</span>
          </h2>
          <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-pencil">
            {achievements && achievements.length > 0
              ? `${String(achievements.length).padStart(2, '0')} Recorded`
              : '00 Recorded · Work in Progress'}
          </span>
        </div>

        {achievements && achievements.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 border-t border-l border-rule-strong">
            {achievements.map((ach, i) => (
              <motion.article
                key={ach.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ delay: i * 0.08, duration: 0.55 }}
                className="border-r border-b border-rule-strong p-8 bg-sheet flex flex-col justify-between gap-6 group hover:bg-ink hover:text-paper transition-colors duration-300"
              >
                <div>
                  <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.2em] mb-6">
                    <span className="text-vermilion">{ach.recognition}</span>
                    <span className="text-pencil group-hover:text-paper/60">{ach.date}</span>
                  </div>
                  <h3 className="font-sans text-2xl md:text-3xl font-medium tracking-[-0.02em] mb-3">
                    {ach.title}
                  </h3>
                  <p className="font-sans text-sm md:text-base text-graphite group-hover:text-paper/75 leading-relaxed">
                    {ach.description}
                  </p>
                </div>

                {ach.link && ach.link !== '#' && (
                  <a
                    href={ach.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] w-fit border-b border-current pb-1 hover:text-vermilion transition-colors"
                  >
                    View Credential ↗
                  </a>
                )}
              </motion.article>
            ))}
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="relative border border-dashed border-rule-strong bg-sheet/70 p-8 md:p-16 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
          >
            <div className="lg:col-span-3 flex flex-col items-start gap-3">
              <span className="inline-block px-3 py-1.5 border-2 border-vermilion text-vermilion font-mono text-[10px] uppercase tracking-[0.25em] -rotate-3 font-medium">
                Page Reserved
              </span>
              <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-pencil">
                Logbook Status · Open
              </span>
            </div>

            <div className="lg:col-span-9">
              <p className="font-serif italic text-[clamp(1.75rem,3.4vw,2.8rem)] leading-[1.2] text-ink">
                “Achievements are under construction —{' '}
                <span className="text-vermilion">currently turning effort into results.</span>”
              </p>
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-pencil mt-6">
                No inflated badges. Real wins will be stamped right here as they land.
              </p>
            </div>
          </motion.div>
        )}
      </div>
    </section>
  )
}
