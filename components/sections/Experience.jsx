'use client'

import { motion } from 'framer-motion'
import SectionLabel from '../ui/SectionLabel'

export default function Experience({ experience = [] }) {
  return (
    <section
      id="experience"
      className="relative py-20 md:py-32 px-5 md:px-10 bg-paper border-b border-rule"
    >
      <div className="max-w-[1440px] mx-auto">
        <SectionLabel number="04" label="Experience" note="Leadership & Ops" />

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
          <h2 className="font-sans text-[clamp(2.2rem,5vw,4.5rem)] font-medium leading-[1.02] tracking-[-0.035em] text-ink">
            Where I&apos;ve <span className="font-serif italic font-normal text-vermilion">shipped</span>{' '}
            &amp; led.
          </h2>
          <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-pencil">
            {String(experience.length).padStart(2, '0')} Active Position
          </span>
        </div>

        <div className="space-y-10">
          {experience.map((exp, i) => (
            <motion.article
              key={exp.id}
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-80px' }}
              transition={{ delay: i * 0.08, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className="grid grid-cols-1 lg:grid-cols-12 border-y border-rule-strong"
            >
              {/* Left Role Masthead */}
              <div className="lg:col-span-5 p-6 md:p-10 bg-sheet lg:border-r border-b lg:border-b-0 border-rule-strong flex flex-col justify-between gap-8">
                <div>
                  <div className="flex items-center justify-between gap-3 mb-6 font-mono text-[10px] uppercase tracking-[0.22em]">
                    <span className="px-2.5 py-1 bg-ink text-paper">{exp.duration}</span>
                    <span className="text-vermilion tabular-nums">EXP {exp.id}</span>
                  </div>
                  <h3 className="font-sans text-3xl md:text-4xl font-semibold tracking-[-0.03em] leading-[1.05] text-ink mb-2">
                    {exp.role}
                  </h3>
                  <p className="font-serif italic text-2xl md:text-3xl text-vermilion">
                    {exp.organization}
                  </p>
                </div>

                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-pencil mb-3">
                    Applied Skills
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {exp.skills.map((skill, sIdx) => (
                      <span
                        key={`${skill}-${sIdx}`}
                        className="font-mono text-[10px] uppercase tracking-[0.14em] px-2.5 py-1 border border-rule-strong text-graphite bg-paper"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right Contribution Ledger */}
              <div className="lg:col-span-7 bg-paper flex flex-col">
                <div className="px-6 md:px-10 py-4 border-b border-rule font-mono text-[10px] uppercase tracking-[0.22em] text-pencil flex items-center justify-between">
                  <span>Key Contributions</span>
                  <span>{String(exp.contributions.length).padStart(2, '0')} Entries</span>
                </div>
                <ol className="divide-y divide-rule flex-1">
                  {exp.contributions.map((item, idx) => (
                    <li
                      key={idx}
                      className="px-6 md:px-10 py-5 flex items-start gap-5 hover:bg-stone/45 transition-colors"
                    >
                      <span className="font-mono text-[11px] text-vermilion tabular-nums pt-0.5 shrink-0">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <p className="font-sans text-sm md:text-[15.5px] leading-[1.65] text-ink/85">
                        {item}
                      </p>
                    </li>
                  ))}
                </ol>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  )
}
