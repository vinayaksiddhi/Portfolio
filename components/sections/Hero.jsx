'use client'

import { useContext, useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import MagneticButton from '../ui/MagneticButton'
import { SmoothScrollContext } from '../providers/SmoothScrollProvider'

gsap.registerPlugin(ScrollTrigger)

export default function Hero({ profile, projects = [], socials }) {
  const firstName = profile?.firstName ?? 'Siddhi'
  const lastName = profile?.lastName ?? 'Vinayak'
  const tagline = profile?.tagline ?? 'CSE Student · Full-Stack Developer · Blockchain Explorer'
  const portfolioVersion = profile?.portfolioVersion ?? 'Portfolio Index 2026–27 · Ver. 03'
  const availabilityLabel = profile?.availabilityLabel ?? 'Available for internships'
  const isAvailable = profile?.isAvailable ?? true
  const coordinates = profile?.coordinates ?? '12.97° N, 77.59° E'
  const city = profile?.cityLabel ?? 'Bengaluru, IN'
  const study = profile?.study ?? "B.Tech CSE '29"
  const college = profile?.college ?? 'BMSIT&M'
  const currentRole = profile?.currentRole ?? 'PALS Tech · IEEE CIS'
  const githubUrl =
    socials?.find((s) => s.title.toLowerCase() === 'github')?.url ??
    'https://github.com/vinayaksiddhi'
  const { scrollTo } = useContext(SmoothScrollContext)
  const [ready, setReady] = useState(false)
  const sectionRef = useRef(null)
  const titleRef = useRef(null)

  useEffect(() => {
    const activate = () => setReady(true)
    window.addEventListener('preloaderDone', activate)
    // Safety fallback so Hero is never permanently hidden
    const fallback = setTimeout(activate, 1400)
    return () => {
      window.removeEventListener('preloaderDone', activate)
      clearTimeout(fallback)
    }
  }, [])

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced || !sectionRef.current || !titleRef.current) return undefined

    const ctx = gsap.context(() => {
      gsap.to(titleRef.current, {
        yPercent: -10,
        ease: 'none',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      })
    }, sectionRef)

    return () => ctx.revert()
  }, [])

  return (
    <section
      id="hero"
      ref={sectionRef}
      className="relative min-h-[100svh] pt-24 pb-12 px-5 md:px-10 bg-paper drafting-grid flex flex-col justify-between overflow-x-clip border-b border-rule"
    >
      {/* Top Archival Registration Row */}
      <div className="max-w-[1440px] w-full mx-auto flex flex-wrap items-center justify-between gap-4 font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.22em] text-graphite pt-2">
        <div className="flex items-center gap-3">
          <span className="text-vermilion font-medium">01</span>
          <span className="text-pencil">/ 10</span>
          <span className="text-pencil">—</span>
          <span>{portfolioVersion}</span>
        </div>
        <div className="flex items-center gap-2.5 text-ink">
          <span className="relative flex h-2 w-2">
            {isAvailable && (
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-forest opacity-60" />
            )}
            <span
              className={`relative inline-flex rounded-full h-2 w-2 ${
                isAvailable ? 'bg-forest' : 'bg-pencil'
              }`}
            />
          </span>
          <span>{availabilityLabel}</span>
        </div>
      </div>

      {/* Main Asymmetric Editorial Masthead */}
      <div className="max-w-[1440px] w-full mx-auto my-auto py-10 md:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-end">
          <div ref={titleRef} className="lg:col-span-8">
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-pencil mb-5 md:mb-6">
              {tagline}
            </p>
            <h1 className="leading-[0.86] tracking-[-0.045em] text-ink select-none">
              <span className="block overflow-hidden">
                <motion.span
                  className="block font-sans font-semibold uppercase text-[clamp(3.8rem,12.8vw,11.6rem)]"
                  initial={{ y: '105%' }}
                  animate={ready ? { y: 0 } : { y: '105%' }}
                  transition={{ duration: 0.9, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
                >
                  {firstName}
                </motion.span>
              </span>
              <span className="block overflow-hidden -mt-1 md:-mt-3">
                <motion.span
                  className="block font-serif italic font-normal text-vermilion text-[clamp(4.4rem,14.2vw,13rem)] leading-[0.88]"
                  initial={{ y: '105%' }}
                  animate={ready ? { y: 0 } : { y: '105%' }}
                  transition={{ duration: 0.95, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
                >
                  {lastName}
                </motion.span>
              </span>
            </h1>
          </div>

          {/* Right Pinned Index Card */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={ready ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
            transition={{ duration: 0.8, delay: 0.32, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-4 flex flex-col gap-6"
          >
            <div className="relative bg-sheet border border-rule-strong p-6">
              {/* Tape detail */}
              <div
                aria-hidden="true"
                className="w-14 h-3.5 bg-ochre/55 border border-ink/10 absolute -top-2 right-6 rotate-2"
              />
              <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.2em] text-pencil pb-3 border-b border-rule mb-4">
                <span>Index Sheet · SV</span>
                <span>{coordinates}</span>
              </div>
              <p className="font-sans text-base md:text-[17px] leading-[1.55] text-ink mb-5">
                {profile?.heroStatement ??
                  'Building interfaces at the intersection of engineering logic and visual intuition — from campus event systems to developer tools.'}
              </p>
              <dl className="grid grid-cols-2 gap-y-3 gap-x-4 pt-4 border-t border-rule font-mono text-[10px] uppercase tracking-[0.16em]">
                <div>
                  <dt className="text-pencil mb-0.5">Based In</dt>
                  <dd className="text-ink">{city}</dd>
                </div>
                <div>
                  <dt className="text-pencil mb-0.5">Study</dt>
                  <dd className="text-ink">{study}</dd>
                </div>
                <div>
                  <dt className="text-pencil mb-0.5">College</dt>
                  <dd className="text-ink">{college}</dd>
                </div>
                <div>
                  <dt className="text-pencil mb-0.5">Role</dt>
                  <dd className="text-ink">{currentRole}</dd>
                </div>
              </dl>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <MagneticButton
                variant="primary"
                onClick={() => scrollTo('#projects')}
                data-cursor="EXPLORE"
              >
                Selected Work ↓
              </MagneticButton>
              <a
                href={githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor="OPEN ↗"
                className="inline-flex items-center gap-2 px-6 py-3.5 font-mono text-[11px] uppercase tracking-[0.2em] border border-rule-strong text-ink hover:bg-ink hover:text-paper hover:border-ink transition-colors"
              >
                GitHub ↗
              </a>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Bottom Quick-Jump Project Index Strip */}
      <div className="max-w-[1440px] w-full mx-auto pt-6 border-t border-rule">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
          {projects.slice(0, 4).map((p, idx) => (
            <button
              key={p.slug || p.id}
              type="button"
              suppressHydrationWarning
              onClick={() => scrollTo('#projects')}
              data-cursor="WORK"
              className="group flex items-baseline justify-between gap-2 text-left py-2 border-b border-transparent hover:border-vermilion transition-colors"
            >
              <span className="flex items-baseline gap-2.5 min-w-0">
                <span className="font-mono text-[10px] text-vermilion tabular-nums">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <span className="font-sans text-xs sm:text-sm font-medium text-ink group-hover:text-vermilion transition-colors truncate">
                  {p.name}
                </span>
              </span>
              <span className="font-mono text-[10px] text-pencil hidden sm:inline">
                {p.year}
              </span>
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}
