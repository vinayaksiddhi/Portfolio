'use client'

import { motion } from 'framer-motion'
import SectionLabel from '../ui/SectionLabel'

export default function Hackathons({ hackathons = [] }) {
  return (
    <section
      id="hackathons"
      className="relative py-20 md:py-32 px-5 md:px-10 bg-stone/45 border-b border-rule"
    >
      <div className="max-w-[1440px] mx-auto">
        <SectionLabel number="05" label="Hackathons" note="Sprint Logs" />

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
          <h2 className="font-sans text-[clamp(2.2rem,5vw,4.5rem)] font-medium leading-[1.02] tracking-[-0.035em] text-ink">
            Built under the <span className="font-serif italic font-normal text-cobalt">clock.</span>
          </h2>
          <p className="font-sans text-graphite text-base max-w-sm leading-relaxed">
            Rapid prototypes and team builds shipped inside competitive hackathon sprints.
          </p>
        </div>

        <div className="divide-y divide-rule-strong border-y border-rule-strong">
          {hackathons.map((hack, i) => (
            <motion.article
              key={hack.id}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ delay: i * 0.08, duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              className="group grid grid-cols-1 lg:grid-cols-12 gap-6 py-8 md:py-11 px-2 md:px-4 hover:bg-sheet transition-colors duration-300"
            >
              <div className="lg:col-span-2 flex lg:flex-col justify-between lg:justify-start gap-2 font-mono text-[11px] uppercase tracking-[0.2em]">
                <span className="text-vermilion tabular-nums">LOG {hack.id}</span>
                <span className="text-pencil">{hack.date}</span>
              </div>

              <div className="lg:col-span-4">
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-pencil mb-2">
                  Competition
                </p>
                <h3 className="font-sans text-2xl md:text-3xl font-medium tracking-[-0.025em] text-ink group-hover:text-vermilion transition-colors">
                  {hack.name}
                </h3>
                <p className="font-serif italic text-xl md:text-2xl text-cobalt mt-1">
                  {hack.project}
                </p>
              </div>

              <div className="lg:col-span-4 flex items-center">
                <p className="font-sans text-sm md:text-[15.5px] leading-[1.65] text-graphite">
                  {hack.description}
                </p>
              </div>

              <div className="lg:col-span-2 flex lg:justify-end items-center">
                {hack.link && hack.link !== '#' && (
                  <a
                    href={hack.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-cursor="OPEN ↗"
                    className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-ink border border-rule-strong px-4 py-2.5 group-hover:bg-ink group-hover:text-paper group-hover:border-ink transition-colors whitespace-nowrap"
                  >
                    Repo ↗
                  </a>
                )}
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  )
}
