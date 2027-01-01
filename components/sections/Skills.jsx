'use client'

import { motion } from 'framer-motion'
import SectionLabel from '../ui/SectionLabel'

const skillGroups = [
  {
    index: 'A',
    title: 'Engineering & Web',
    note: 'Interfaces, algorithms & modern web fundamentals.',
    group: 'Engineering',
  },
  {
    index: 'B',
    title: 'Design & Visual',
    note: 'Typography, hierarchy, layouts & Figma craft.',
    group: 'Design',
  },
  {
    index: 'C',
    title: 'Execution & Ops',
    note: 'Shipping under constraints, leading events & teams.',
    group: 'Operations',
  },
]

export default function Skills({ skills = [] }) {
  return (
    <section
      id="skills"
      className="relative py-20 md:py-32 px-5 md:px-10 bg-stone/55 border-b border-rule"
    >
      <div className="max-w-[1440px] mx-auto">
        <SectionLabel number="03" label="Skills" note="Capability Matrix" />

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
          <h2 className="font-sans text-[clamp(2.2rem,5vw,4.5rem)] font-medium leading-[1.02] tracking-[-0.035em] text-ink">
            What I work <span className="font-serif italic font-normal text-cobalt">with.</span>
          </h2>
          <p className="font-sans text-graphite text-base max-w-sm leading-relaxed">
            {String(skills.length).padStart(2, '0')} core tools and disciplines spanning frontend
            engineering, visual design, and event execution.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 border-t border-l border-rule-strong">
          {skillGroups.map((grp, gIdx) => {
            const groupItems = skills.filter((s) => s.group === grp.group)
            return (
              <motion.div
                key={grp.index}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ delay: gIdx * 0.08, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                className="border-r border-b border-rule-strong bg-paper/70 flex flex-col"
              >
                <div className="p-6 md:p-7 border-b border-rule flex items-start justify-between gap-4">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-vermilion mb-2">
                      Group {grp.index}
                    </p>
                    <h3 className="font-sans text-2xl font-medium tracking-[-0.025em] text-ink">
                      {grp.title}
                    </h3>
                    <p className="font-sans text-sm text-graphite mt-1.5 leading-relaxed">
                      {grp.note}
                    </p>
                  </div>
                  <span className="font-serif italic text-4xl text-ink/15 leading-none select-none">
                    {grp.index}
                  </span>
                </div>

                <ul className="divide-y divide-rule flex-1">
                  {groupItems.map((skill, sIdx) => (
                    <li
                      key={`${skill.id || skill.code}-${sIdx}`}
                      className="group px-6 py-4 flex items-center justify-between gap-4 hover:bg-ink hover:text-paper transition-colors duration-250"
                    >
                      <div className="flex items-baseline gap-3.5 min-w-0">
                        <span className="font-mono text-[10px] text-pencil group-hover:text-vermilion tabular-nums transition-colors">
                          {skill.code}
                        </span>
                        <span className="font-sans text-base font-medium tracking-[-0.01em] truncate">
                          {skill.name}
                        </span>
                      </div>
                      <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-pencil group-hover:text-paper/75 text-right shrink-0 transition-colors">
                        {skill.level}
                      </span>
                    </li>
                  ))}
                </ul>
              </motion.div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
