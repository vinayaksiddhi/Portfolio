'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import SectionLabel from '../ui/SectionLabel'

const ROTATIONS = ['-rotate-2', 'rotate-1', '-rotate-1', 'rotate-2', '-rotate-1']

export default function BeyondCode({ beyondData = { about: '', hobbies: [], journey: '', exploring: '' } }) {
  return (
    <section
      id="beyond"
      className="relative py-20 md:py-32 px-5 md:px-10 bg-paper border-b border-rule overflow-x-clip"
    >
      <div className="max-w-[1440px] mx-auto">
        <SectionLabel number="09" label="Beyond Code" note="Field Notes" />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left Pull Quote */}
          <motion.div
            className="lg:col-span-7"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          >
            <h2 className="font-sans text-[clamp(2.2rem,5vw,4.5rem)] font-medium leading-[1.02] tracking-[-0.035em] text-ink mb-8">
              Apart from <span className="font-serif italic font-normal text-vermilion">code.</span>
            </h2>
            <blockquote className="font-serif italic text-[clamp(1.6rem,3vw,2.5rem)] leading-[1.32] text-ink/90 max-w-2xl border-l-2 border-vermilion pl-6 md:pl-8">
              “{beyondData.about}”
            </blockquote>

            <div className="mt-12 pt-8 border-t border-rule grid grid-cols-1 sm:grid-cols-2 gap-8">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-pencil mb-3">
                  Learning Journey
                </p>
                <p className="font-sans text-sm md:text-[15.5px] leading-[1.68] text-graphite">
                  {beyondData.journey}
                </p>
              </div>
              <div className="bg-stone p-5 border border-rule-strong">
                <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-cobalt mb-2">
                  Currently Exploring
                </p>
                <p className="font-serif italic text-2xl leading-snug text-ink">
                  {beyondData.exploring}
                </p>
              </div>
            </div>

            <div className="mt-10">
              <Link
                href="/journal"
                data-cursor="JOURNAL"
                className="inline-flex items-center gap-3 px-6 py-3.5 bg-ink text-paper font-mono text-[11px] uppercase tracking-[0.2em] hover:bg-vermilion transition-colors"
              >
                Explore my journal →
              </Link>
            </div>
          </motion.div>

          {/* Right Tactile Desk Stamp Collage */}
          <motion.div
            className="lg:col-span-5"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.7, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="bg-sheet border border-rule-strong p-7 md:p-9 relative">
              <div
                aria-hidden="true"
                className="w-16 h-3.5 bg-ochre/60 border border-ink/10 absolute -top-2 left-8 -rotate-2"
              />
              <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.22em] text-pencil pb-4 border-b border-rule mb-6">
                <span>Interests &amp; Off-Hours</span>
                <span>0{beyondData.hobbies.length} Tags</span>
              </div>

              <div className="flex flex-wrap gap-3.5">
                {beyondData.hobbies.map((hobby, i) => (
                  <span
                    key={`${hobby}-${i}`}
                    className={`inline-flex items-center gap-2 px-4 py-2.5 bg-paper border border-rule-strong font-mono text-xs uppercase tracking-[0.14em] text-ink transition-transform duration-300 hover:rotate-0 hover:bg-ink hover:text-paper ${
                      ROTATIONS[i % ROTATIONS.length]
                    }`}
                  >
                    <span className="text-vermilion text-[10px]">0{i + 1}</span>
                    {hobby}
                  </span>
                ))}
              </div>

              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-pencil mt-8 pt-4 border-t border-rule">
                Collected between classes, hackathons &amp; weekend trips.
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
