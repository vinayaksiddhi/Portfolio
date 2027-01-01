'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import SectionLabel from '../ui/SectionLabel'

function CertSpecimen({ cert }) {
  const [imgError, setImgError] = useState(false)

  return (
    <motion.article
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
      className="grid grid-cols-1 lg:grid-cols-12 border border-rule-strong bg-sheet"
    >
      {/* Visual Credential Frame */}
      <div className="lg:col-span-6 p-6 md:p-8 bg-stone/60 border-b lg:border-b-0 lg:border-r border-rule-strong flex items-center justify-center">
        <div className="w-full aspect-[16/10] bg-paper border border-rule-strong p-3 relative overflow-hidden">
          {!imgError && cert.image ? (
            // eslint-disable-next-line @next/next/no-img-element -- External expiring LinkedIn URL requires graceful client onError fallback
            <img
              src={cert.image}
              alt={cert.title}
              onError={() => setImgError(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full border border-dashed border-rule-strong flex flex-col justify-between p-6 bg-paper">
              <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.2em] text-pencil">
                <span>Credential Specimen</span>
                <span>CERT {cert.id}</span>
              </div>
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-cobalt mb-2">
                  Verified Issuer · {cert.issuer}
                </p>
                <p className="font-serif italic text-2xl md:text-3xl text-ink leading-snug">
                  {cert.title}
                </p>
              </div>
              <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.18em] text-graphite pt-4 border-t border-rule">
                <span>{cert.date}</span>
                <span className="text-forest font-medium">● Recorded</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Credential Details */}
      <div className="lg:col-span-6 p-6 md:p-10 flex flex-col justify-between gap-8">
        <div>
          <div className="flex items-center justify-between gap-4 font-mono text-[10px] uppercase tracking-[0.22em] mb-6">
            <span className="text-cobalt font-medium">{cert.issuer}</span>
            <span className="text-pencil tabular-nums">CERT {cert.id}</span>
          </div>
          <h3 className="font-sans text-2xl md:text-4xl font-medium tracking-[-0.025em] leading-[1.1] text-ink mb-4">
            {cert.title}
          </h3>
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-graphite">
            {cert.date}
          </p>
        </div>

        <div className="pt-6 border-t border-rule flex flex-wrap items-center justify-between gap-4">
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-pencil">
            Archival Entry · AI &amp; Applied ML
          </span>
          {cert.link && cert.link !== '#' && (
            <a
              href={cert.link}
              target="_blank"
              rel="noopener noreferrer"
              data-cursor="OPEN ↗"
              className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-ink border-b border-ink pb-0.5 hover:text-vermilion hover:border-vermilion transition-colors"
            >
              View Credential ↗
            </a>
          )}
        </div>
      </div>
    </motion.article>
  )
}

export default function Certifications({ certifications = [] }) {
  return (
    <section
      id="certifications"
      className="relative py-20 md:py-32 px-5 md:px-10 bg-stone/40 border-b border-rule"
    >
      <div className="max-w-[1440px] mx-auto">
        <SectionLabel number="07" label="Certifications" note="Credentials" />

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
          <h2 className="font-sans text-[clamp(2.2rem,5vw,4.5rem)] font-medium leading-[1.02] tracking-[-0.035em] text-ink">
            Verified <span className="font-serif italic font-normal text-cobalt">learning.</span>
          </h2>
          <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-pencil">
            {String(certifications.length).padStart(2, '0')} Credential
            {certifications.length === 1 ? '' : 's'}
          </span>
        </div>

        <div className="space-y-8">
          {certifications.map((cert) => (
            <CertSpecimen key={cert.id} cert={cert} />
          ))}
        </div>
      </div>
    </section>
  )
}
