'use client'

import { useContext, useEffect, useState } from 'react'
import Image from 'next/image'
import { motion, AnimatePresence } from 'framer-motion'
import SectionLabel from '../ui/SectionLabel'
import { SmoothScrollContext } from '../providers/SmoothScrollProvider'

function isUnoptimizedExternalUrl(src) {
  if (!src) return false
  if (src.startsWith('/api/blob?')) return true
  if (src.startsWith('/')) return false
  try {
    const { hostname } = new URL(src)
    return !(
      hostname.endsWith('.public.blob.vercel-storage.com') ||
      hostname === 'res.cloudinary.com' ||
      hostname === 'media.licdn.com'
    )
  } catch {
    return true
  }
}

export default function Projects({ projects = [] }) {
  const dynamicFilters = [
    'All',
    ...Array.from(new Set(projects.map((p) => p.category).filter(Boolean))),
  ]
  const { stopScroll, startScroll } = useContext(SmoothScrollContext)
  const [filter, setFilter] = useState('All')
  const [view, setView] = useState('showcase')
  const [activeProject, setActiveProject] = useState(null)
  const [hoverPreview, setHoverPreview] = useState(null)
  const [cursorPos, setCursorPos] = useState({ x: 0, y: 0 })

  const filtered =
    filter === 'All' ? projects : projects.filter((p) => p.category === filter)

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') setActiveProject(null)
    }
    if (activeProject) {
      document.body.style.overflow = 'hidden'
      stopScroll()
      window.addEventListener('keydown', onKey)
    } else {
      document.body.style.overflow = ''
      startScroll()
    }
    return () => {
      document.body.style.overflow = ''
      startScroll()
      window.removeEventListener('keydown', onKey)
    }
  }, [activeProject, stopScroll, startScroll])

  const openNext = (dir) => {
    if (!activeProject) return
    const idx = projects.findIndex((p) => p.id === activeProject.id)
    const next = projects[(idx + dir + projects.length) % projects.length]
    setActiveProject(next)
  }

  return (
    <section
      id="projects"
      className="relative py-24 md:py-36 px-5 md:px-10 bg-ink text-paper drafting-grid-dark overflow-x-clip"
    >
      <div className="max-w-[1440px] mx-auto">
        <SectionLabel number="08" label="Selected Work" dark note="Verified Archive" />

        {/* Section Header + Controls */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end mb-16 md:mb-20">
          <div className="lg:col-span-7">
            <h2 className="font-sans text-[clamp(2.8rem,7.2vw,6.8rem)] font-medium leading-[0.9] tracking-[-0.045em] text-paper">
              Selected{' '}
              <span className="font-serif italic font-normal text-vermilion">work.</span>
            </h2>
            <p className="font-sans text-paper/65 text-base md:text-lg max-w-xl mt-6 leading-relaxed">
              {String(projects.length).padStart(2, '0')} published builds and hackathon sprints —
              presented with art-directed preview plates, concise case notes, and verified links.
            </p>
          </div>

          <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col items-start sm:items-end justify-end gap-4">
            {/* Category Filter */}
            <div
              className="inline-flex flex-wrap border border-rule-light"
              role="group"
              aria-label="Filter projects"
            >
              {dynamicFilters.map((item) => {
                const active = filter === item
                const count =
                  item === 'All'
                    ? projects.length
                    : projects.filter((p) => p.category === item).length
                return (
                  <button
                    key={item}
                    type="button"
                    suppressHydrationWarning
                    onClick={() => setFilter(item)}
                    className={`px-4 py-2 font-mono text-[10px] uppercase tracking-[0.2em] transition-colors ${
                      active
                        ? 'bg-paper text-ink'
                        : 'text-paper/65 hover:text-paper hover:bg-paper/10'
                    }`}
                  >
                    {item}{' '}
                    <span className={active ? 'text-vermilion' : 'text-paper/40'}>
                      0{count}
                    </span>
                  </button>
                )
              })}
            </div>

            {/* View Mode Toggle */}
            <div className="inline-flex items-center gap-4 font-mono text-[10px] uppercase tracking-[0.22em]">
              <button
                type="button"
                suppressHydrationWarning
                onClick={() => setView('showcase')}
                className={`pb-1 border-b transition-colors ${
                  view === 'showcase'
                    ? 'text-vermilion border-vermilion'
                    : 'text-paper/50 border-transparent hover:text-paper'
                }`}
              >
                01 Showcase
              </button>
              <button
                type="button"
                suppressHydrationWarning
                onClick={() => setView('index')}
                className={`pb-1 border-b transition-colors ${
                  view === 'index'
                    ? 'text-vermilion border-vermilion'
                    : 'text-paper/50 border-transparent hover:text-paper'
                }`}
              >
                02 Index
              </button>
            </div>
          </div>
        </div>

        {/* SHOWCASE MODE — Asymmetric Large-Format Editorial Compositions */}
        <AnimatePresence mode="wait">
          {view === 'showcase' ? (
            <motion.div
              key={`showcase-${filter}`}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="space-y-20 md:space-y-28"
            >
              {filtered.map((project, idx) => {
                const isReversed = idx % 2 === 1
                const isWide = idx === 0 && filtered.length >= 3

                return (
                  <motion.article
                    key={project.id}
                    initial={{ opacity: 0, y: 36 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: '-80px' }}
                    transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
                    className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center pt-10 border-t border-rule-light"
                  >
                    {/* Large Visual Plate */}
                    <div
                      className={`${
                        isWide
                          ? 'lg:col-span-8'
                          : isReversed
                          ? 'lg:col-span-7 lg:order-2'
                          : 'lg:col-span-7'
                      }`}
                    >
                      <button
                        type="button"
                        suppressHydrationWarning
                        onClick={() => setActiveProject(project)}
                        data-cursor="CASE STUDY"
                        className="group relative block w-full overflow-hidden bg-ink-soft border border-rule-light text-left"
                      >
                        <div className="relative aspect-[16/10] w-full overflow-hidden">
                          {project.image ? (
                            <Image
                              src={project.image}
                              alt={`${project.name} — ${project.subtitle}`}
                              fill
                              unoptimized={isUnoptimizedExternalUrl(project.image)}
                              sizes={isWide ? '(max-width: 1024px) 100vw, 66vw' : '(max-width: 1024px) 100vw, 58vw'}
                              className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.045]"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center bg-ink-soft font-mono text-xs uppercase tracking-[0.22em] text-paper/40">
                              No Cover Plate
                            </div>
                          )}
                          <div className="absolute inset-0 bg-ink/10 group-hover:bg-ink/0 transition-colors duration-500" />
                          {/* Registration index stamp */}
                          <div className="absolute top-4 left-4 flex items-center gap-2 bg-ink/85 text-paper px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.2em] border border-rule-light">
                            <span
                              className="w-2 h-2"
                              style={{ backgroundColor: project.accent }}
                            />
                            <span>Plate {project.id}</span>
                          </div>
                          <div className="absolute bottom-4 right-4 bg-paper text-ink px-3.5 py-2 font-mono text-[10px] uppercase tracking-[0.2em] translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
                            Open Case Study →
                          </div>
                        </div>
                      </button>
                    </div>

                    {/* Editorial Narrative Column */}
                    <div
                      className={`flex flex-col justify-between gap-6 ${
                        isWide
                          ? 'lg:col-span-4'
                          : isReversed
                          ? 'lg:col-span-5 lg:order-1'
                          : 'lg:col-span-5'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-4 font-mono text-[10px] uppercase tracking-[0.22em] text-paper/55 mb-5">
                          <span className="flex items-center gap-2">
                            <span className="text-vermilion tabular-nums font-medium">
                              {project.id}
                            </span>
                            <span>/ {project.category}</span>
                            {project.featured && (
                              <span className="px-1.5 py-0.5 bg-ochre text-ink text-[9px] tracking-[0.14em]">
                                Featured
                              </span>
                            )}
                          </span>
                          <span>{project.year}</span>
                        </div>

                        <h3 className="font-sans text-[clamp(2rem,3.6vw,3.4rem)] font-medium tracking-[-0.035em] leading-[1] text-paper mb-2">
                          <button
                            type="button"
                            suppressHydrationWarning
                            onClick={() => setActiveProject(project)}
                            className="text-left hover:text-vermilion transition-colors"
                          >
                            {project.name}
                          </button>
                        </h3>
                        <p className="font-serif italic text-xl text-paper/75 mb-5">
                          {project.subtitle}
                        </p>
                        <p className="font-sans text-sm md:text-[15.5px] leading-[1.68] text-paper/68 mb-6">
                          {project.shortDesc}
                        </p>

                        <div className="flex flex-wrap gap-2 mb-8">
                          {project.tech.map((t, techIdx) => (
                            <span
                              key={`${t}-${techIdx}`}
                              className="font-mono text-[10px] uppercase tracking-[0.14em] px-2.5 py-1 border border-rule-light text-paper/75"
                            >
                              {t}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-3 pt-5 border-t border-rule-light">
                        <button
                          type="button"
                          suppressHydrationWarning
                          onClick={() => setActiveProject(project)}
                          className="px-4 py-2.5 bg-paper text-ink font-mono text-[10px] uppercase tracking-[0.2em] hover:bg-vermilion hover:text-paper transition-colors"
                        >
                          Case Study →
                        </button>
                        {project.github && (
                          <a
                            href={project.github}
                            target="_blank"
                            rel="noopener noreferrer"
                            data-cursor="OPEN ↗"
                            className="px-4 py-2.5 border border-rule-light-strong text-paper/85 font-mono text-[10px] uppercase tracking-[0.2em] hover:border-paper hover:text-paper transition-colors"
                          >
                            GitHub ↗
                          </a>
                        )}
                        {project.live && (
                          <a
                            href={project.live}
                            target="_blank"
                            rel="noopener noreferrer"
                            data-cursor="LIVE ↗"
                            className="px-4 py-2.5 border border-rule-light-strong text-paper/85 font-mono text-[10px] uppercase tracking-[0.2em] hover:border-vermilion hover:text-vermilion transition-colors"
                          >
                            Live Demo ↗
                          </a>
                        )}
                      </div>
                    </div>
                  </motion.article>
                )
              })}
            </motion.div>
          ) : (
            /* INDEX MODE — Classic Awwwards Editorial List + Hover Preview Plate */
            <motion.div
              key={`index-${filter}`}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.4 }}
              onMouseMove={(e) => setCursorPos({ x: e.clientX, y: e.clientY })}
              onMouseLeave={() => setHoverPreview(null)}
              className="relative divide-y divide-rule-light border-y border-rule-light"
            >
              {filtered.map((project) => (
                <button
                  key={project.id}
                  type="button"
                  onClick={() => setActiveProject(project)}
                  onMouseEnter={() => setHoverPreview(project)}
                  data-cursor="VIEW"
                  className="group w-full py-7 md:py-9 px-2 grid grid-cols-1 md:grid-cols-12 gap-4 items-baseline text-left hover:bg-paper/[0.04] transition-colors"
                >
                  <span className="md:col-span-1 font-mono text-xs text-vermilion tabular-nums">
                    {project.id}
                  </span>
                  <span className="md:col-span-5 font-sans text-3xl md:text-4xl font-medium tracking-[-0.03em] text-paper group-hover:font-serif group-hover:italic group-hover:font-normal group-hover:translate-x-2 transition-all">
                    {project.name}
                  </span>
                  <span className="md:col-span-3 font-mono text-[10px] uppercase tracking-[0.2em] text-paper/60">
                    {project.category} · {project.context}
                  </span>
                  <span className="md:col-span-2 font-mono text-[10px] uppercase tracking-[0.2em] text-paper/50 md:text-right">
                    {project.year}
                  </span>
                  <span className="md:col-span-1 font-mono text-xs text-paper/60 md:text-right group-hover:text-vermilion transition-colors">
                    ↗
                  </span>
                </button>
              ))}

              {/* Desktop Cursor-Following Preview Plate */}
              <AnimatePresence>
                {hoverPreview?.image && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ duration: 0.22 }}
                    className="hidden lg:block fixed z-[120] pointer-events-none w-[340px] aspect-[16/10] border border-rule-light bg-ink shadow-2xl overflow-hidden"
                    style={{
                      left:
                        typeof window !== 'undefined'
                          ? Math.min(cursorPos.x + 28, window.innerWidth - 368)
                          : cursorPos.x + 28,
                      top:
                        typeof window !== 'undefined'
                          ? Math.max(24, Math.min(cursorPos.y - 105, window.innerHeight - 235))
                          : cursorPos.y - 105,
                    }}
                  >
                    <Image
                      src={hoverPreview.image}
                      alt=""
                      fill
                      unoptimized={isUnoptimizedExternalUrl(hoverPreview.image)}
                      sizes="340px"
                      className="object-cover"
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Editorial Case Study Drawer / Modal */}
      <AnimatePresence>
        {activeProject && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={`${activeProject.name} case study`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 z-[190] bg-ink/80 backdrop-blur-sm flex justify-end"
            onClick={() => setActiveProject(null)}
          >
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-3xl bg-paper text-ink h-full overflow-y-auto flex flex-col justify-between border-l border-rule-strong"
            >
              <div>
                {/* Sticky Drawer Header */}
                <div className="sticky top-0 z-10 bg-paper/95 backdrop-blur-sm border-b border-rule px-6 md:px-10 h-16 flex items-center justify-between">
                  <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-graphite">
                    Case Study · <span className="text-vermilion">{activeProject.id}</span> / 04
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveProject(null)}
                    className="font-mono text-[11px] uppercase tracking-[0.2em] px-3 py-1.5 border border-rule-strong hover:bg-ink hover:text-paper transition-colors"
                  >
                    Close ✕
                  </button>
                </div>

                {/* Image Plate */}
                <div className="relative aspect-[16/10] w-full bg-ink border-b border-rule overflow-hidden">
                  {activeProject.image ? (
                    <Image
                      src={activeProject.image}
                      alt={activeProject.name}
                      fill
                      unoptimized={isUnoptimizedExternalUrl(activeProject.image)}
                      sizes="(max-width: 768px) 100vw, 768px"
                      className="object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center font-mono text-xs uppercase tracking-[0.2em] text-paper/40">
                      No Cover Plate
                    </div>
                  )}
                </div>

                <div className="p-6 md:p-10">
                  <div className="flex flex-wrap items-center gap-3 font-mono text-[10px] uppercase tracking-[0.2em] text-pencil mb-4">
                    <span
                      className="inline-block w-2 h-2"
                      style={{ backgroundColor: activeProject.accent }}
                    />
                    <span>{activeProject.category}</span>
                    <span>·</span>
                    <span>{activeProject.year}</span>
                    <span>·</span>
                    <span>{activeProject.status}</span>
                  </div>

                  <h3 className="font-sans text-4xl md:text-5xl font-semibold tracking-[-0.035em] leading-[0.98] text-ink mb-2">
                    {activeProject.name}
                  </h3>
                  <p className="font-serif italic text-2xl text-vermilion mb-8">
                    {activeProject.subtitle}
                  </p>

                  {/* Spec Strip */}
                  <dl className="grid grid-cols-1 sm:grid-cols-2 gap-6 py-6 border-y border-rule mb-8 font-mono text-[11px]">
                    <div>
                      <dt className="text-pencil uppercase tracking-[0.18em] mb-1">Role</dt>
                      <dd className="text-ink font-sans text-sm font-medium">
                        {activeProject.role}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-pencil uppercase tracking-[0.18em] mb-1">Context</dt>
                      <dd className="text-ink font-sans text-sm font-medium">
                        {activeProject.context}
                      </dd>
                    </div>
                  </dl>

                  <h4 className="font-mono text-[10px] uppercase tracking-[0.22em] text-pencil mb-3">
                    Overview
                  </h4>
                  <p className="font-sans text-base md:text-lg leading-[1.7] text-ink/85 mb-8 whitespace-pre-line">
                    {activeProject.fullDesc}
                  </p>

                  <h4 className="font-mono text-[10px] uppercase tracking-[0.22em] text-pencil mb-3">
                    Highlights
                  </h4>
                  <ul className="divide-y divide-rule border-y border-rule mb-8">
                    {activeProject.highlights.map((h, i) => (
                      <li key={i} className="py-3.5 flex items-start gap-4 text-sm md:text-base">
                        <span className="font-mono text-[11px] text-vermilion pt-0.5 tabular-nums">
                          0{i + 1}
                        </span>
                        <span className="font-sans text-graphite leading-relaxed">{h}</span>
                      </li>
                    ))}
                  </ul>

                  <h4 className="font-mono text-[10px] uppercase tracking-[0.22em] text-pencil mb-3">
                    Focus &amp; Stack
                  </h4>
                  <div className="flex flex-wrap gap-2 mb-8">
                    {activeProject.tech.map((t, techIdx) => (
                      <span
                        key={`${t}-${techIdx}`}
                        className="font-mono text-[10px] uppercase tracking-[0.16em] px-3 py-1.5 bg-stone border border-rule-strong text-ink"
                      >
                        {t}
                      </span>
                    ))}
                  </div>

                  {Array.isArray(activeProject.galleryImages) &&
                    activeProject.galleryImages.length > 0 && (
                      <div className="mb-8">
                        <h4 className="font-mono text-[10px] uppercase tracking-[0.22em] text-pencil mb-3">
                          Gallery ({activeProject.galleryImages.length})
                        </h4>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {activeProject.galleryImages.map((imgUrl, idx) => (
                            <div
                              key={`${imgUrl}-${idx}`}
                              className="relative aspect-[16/10] border border-rule-strong bg-ink overflow-hidden"
                            >
                              <Image
                                src={imgUrl}
                                alt={`${activeProject.name} gallery ${idx + 1}`}
                                fill
                                unoptimized={isUnoptimizedExternalUrl(imgUrl)}
                                sizes="(max-width: 640px) 100vw, 340px"
                                className="object-cover"
                              />
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                  {activeProject.note && (
                    <p className="font-mono text-[11px] text-graphite bg-stone/70 border-l-2 border-vermilion p-4 mb-8 leading-relaxed">
                      {activeProject.note}
                    </p>
                  )}

                  <div className="flex flex-wrap gap-3">
                    {activeProject.github && (
                      <a
                        href={activeProject.github}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-6 py-3.5 bg-ink text-paper font-mono text-[11px] uppercase tracking-[0.2em] hover:bg-vermilion transition-colors"
                      >
                        GitHub Repository ↗
                      </a>
                    )}
                    {activeProject.live && (
                      <a
                        href={activeProject.live}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-6 py-3.5 border border-rule-strong text-ink font-mono text-[11px] uppercase tracking-[0.2em] hover:bg-ink hover:text-paper transition-colors"
                      >
                        Visit Live Demo ↗
                      </a>
                    )}
                  </div>
                </div>
              </div>

              {/* Drawer Next / Prev Footer */}
              <div className="border-t border-rule px-6 md:px-10 py-5 flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.18em] bg-stone/50">
                <button
                  type="button"
                  onClick={() => openNext(-1)}
                  className="hover:text-vermilion transition-colors"
                >
                  ← Previous
                </button>
                <button
                  type="button"
                  onClick={() => openNext(1)}
                  className="hover:text-vermilion transition-colors"
                >
                  Next Project →
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}
