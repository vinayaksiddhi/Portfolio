'use client'

import { useContext, useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { SmoothScrollContext } from '../providers/SmoothScrollProvider'

const INDEX_ITEMS = [
  { num: '01', label: 'Hero', href: '#hero', note: 'Introduction & masthead' },
  { num: '02', label: 'About', href: '#about', note: 'Background & spec sheet' },
  { num: '03', label: 'Skills', href: '#skills', note: 'Engineering, design & ops' },
  { num: '04', label: 'Experience', href: '#experience', note: 'IEEE CIS BMSIT&M' },
  { num: '05', label: 'Hackathons', href: '#hackathons', note: 'Nakshatra & OverClock' },
  { num: '06', label: 'Achievements', href: '#achievements', note: 'Milestones & logbook' },
  { num: '07', label: 'Certifications', href: '#certifications', note: 'Verified credentials' },
  { num: '08', label: 'Selected Work', href: '#projects', note: '04 curated builds & case studies' },
  { num: '09', label: 'Beyond Code', href: '#beyond', note: 'Field notes & curiosity' },
  { num: '10', label: 'Contact', href: '#contact', note: 'Say hello & links' },
]

export default function Navbar() {
  const pathname = usePathname()
  const router = useRouter()
  const { scrollTo, stopScroll, startScroll } = useContext(SmoothScrollContext)
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [time, setTime] = useState('')
  const [hoveredItem, setHoveredItem] = useState(INDEX_ITEMS[7])

  useEffect(() => {
    const updateTime = () => {
      try {
        const formatted = new Intl.DateTimeFormat('en-IN', {
          timeZone: 'Asia/Kolkata',
          hour: '2-digit',
          minute: '2-digit',
          hour12: false,
        }).format(new Date())
        setTime(`${formatted} IST`)
      } catch {
        setTime('IST')
      }
    }
    updateTime()
    const timer = setInterval(updateTime, 30000)
    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (menuOpen) {
      document.body.style.overflow = 'hidden'
      stopScroll()
    } else {
      document.body.style.overflow = ''
      startScroll()
    }
    return () => {
      document.body.style.overflow = ''
      startScroll()
    }
  }, [menuOpen, stopScroll, startScroll])

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') setMenuOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const handleJump = (href) => {
    setMenuOpen(false)
    if (pathname !== '/') {
      router.push(`/${href}`)
      return
    }
    scrollTo(href)
  }

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-[140] transition-all duration-300 ${
          scrolled
            ? 'bg-paper/92 backdrop-blur-sm border-b border-rule'
            : 'bg-transparent border-b border-transparent'
        }`}
      >
        <div className="max-w-[1440px] mx-auto px-5 md:px-10 h-16 flex items-center justify-between gap-4">
          <button
            type="button"
            suppressHydrationWarning
            onClick={() => handleJump('#hero')}
            className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.2em] text-ink hover:text-vermilion transition-colors"
            data-cursor="TOP"
          >
            <span className="inline-flex items-center justify-center w-6 h-6 bg-ink text-paper text-[10px] font-medium tracking-normal">
              SV
            </span>
            <span className="hidden sm:inline">Siddhi Vinayak</span>
            <span className="hidden lg:inline text-pencil">· {time || 'BLR, IN'}</span>
          </button>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 font-mono text-[11px] uppercase tracking-[0.18em] text-graphite"
          >
            <button
              type="button"
              suppressHydrationWarning
              onClick={() => handleJump('#projects')}
              className="editorial-link hover:text-ink transition-colors"
            >
              Work<sup className="text-vermilion text-[9px] ml-0.5">04</sup>
            </button>
            <button
              type="button"
              suppressHydrationWarning
              onClick={() => handleJump('#about')}
              className="editorial-link hover:text-ink transition-colors"
            >
              About
            </button>
            <button
              type="button"
              suppressHydrationWarning
              onClick={() => handleJump('#experience')}
              className="editorial-link hover:text-ink transition-colors"
            >
              Experience
            </button>
            <button
              type="button"
              suppressHydrationWarning
              onClick={() => handleJump('#contact')}
              className="editorial-link hover:text-ink transition-colors"
            >
              Contact
            </button>
            <Link
              href="/journal"
              className={`editorial-link transition-colors ${
                pathname?.startsWith('/journal')
                  ? 'text-vermilion'
                  : 'text-ink hover:text-vermilion'
              }`}
            >
              Journal ↗
            </Link>
          </nav>

          <button
            type="button"
            suppressHydrationWarning
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-controls="portfolio-index-drawer"
            data-cursor={menuOpen ? 'CLOSE' : 'INDEX'}
            className="inline-flex items-center gap-2.5 px-3.5 py-2 border border-rule-strong font-mono text-[11px] uppercase tracking-[0.2em] text-ink hover:bg-ink hover:text-paper hover:border-ink transition-colors"
          >
            <span>{menuOpen ? 'Close' : 'Index'}</span>
            <span className={menuOpen ? 'text-vermilion' : 'text-pencil'}>
              {menuOpen ? '✕' : '[10]'}
            </span>
          </button>
        </div>
      </header>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="portfolio-index-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Portfolio Table of Contents"
            initial={{ opacity: 0, clipPath: 'inset(0 0 100% 0)' }}
            animate={{ opacity: 1, clipPath: 'inset(0 0 0% 0)' }}
            exit={{ opacity: 0, clipPath: 'inset(0 0 100% 0)' }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-[135] bg-ink text-paper pt-24 pb-10 px-5 md:px-10 overflow-y-auto flex flex-col justify-between"
          >
            <div className="max-w-[1440px] w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 flex-1">
              <div className="lg:col-span-8 flex flex-col">
                <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-vermilion mb-6">
                  Table of Contents · Portfolio Index 2026–27
                </p>
                <div className="divide-y divide-rule-light border-y border-rule-light">
                  {INDEX_ITEMS.map((item, idx) => (
                    <motion.button
                      key={item.num}
                      type="button"
                      onClick={() => handleJump(item.href)}
                      onMouseEnter={() => setHoveredItem(item)}
                      initial={{ opacity: 0, y: 18 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        delay: 0.08 + idx * 0.035,
                        duration: 0.45,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      className="w-full py-3.5 md:py-4 flex items-baseline justify-between gap-4 text-left group hover:pl-3 transition-all duration-300"
                    >
                      <div className="flex items-baseline gap-4 md:gap-8">
                        <span className="font-mono text-xs text-vermilion tabular-nums">
                          {item.num}
                        </span>
                        <span className="font-sans text-2xl sm:text-3xl md:text-4xl font-medium tracking-[-0.03em] group-hover:font-serif group-hover:italic group-hover:font-normal transition-all">
                          {item.label}
                        </span>
                      </div>
                      <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-paper/45 group-hover:text-paper transition-colors hidden sm:inline">
                        {item.note} →
                      </span>
                    </motion.button>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-4 flex flex-col justify-between border-t lg:border-t-0 lg:border-l border-rule-light pt-8 lg:pt-0 lg:pl-10">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-paper/45 mb-3">
                    Active Chapter
                  </p>
                  <p className="font-serif italic text-5xl text-vermilion mb-2">
                    {hoveredItem.num} — {hoveredItem.label}
                  </p>
                  <p className="font-sans text-paper/70 text-base leading-relaxed">
                    {hoveredItem.note}. Jump directly to this chapter or scroll naturally through the monograph.
                  </p>
                </div>

                <div className="mt-10 space-y-3 font-mono text-[11px] uppercase tracking-[0.18em] text-paper/65">
                  <p className="text-paper/40">Direct Links</p>
                  <div className="flex flex-wrap gap-5">
                    <Link
                      href="/journal"
                      onClick={() => setMenuOpen(false)}
                      className="text-vermilion hover:text-paper transition-colors"
                    >
                      The Journal ↗
                    </Link>
                    <a
                      href="mailto:siddhiv171@gmail.com"
                      className="hover:text-vermilion transition-colors"
                    >
                      Email ↗
                    </a>
                    <a
                      href="https://github.com/vinayaksiddhi"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-vermilion transition-colors"
                    >
                      GitHub ↗
                    </a>
                    <a
                      href="https://www.linkedin.com/in/siddhi-vinayak-86784a386/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-vermilion transition-colors"
                    >
                      LinkedIn ↗
                    </a>
                    <a
                      href="https://www.instagram.com/siddhi.vinayakk/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-vermilion transition-colors"
                    >
                      Instagram ↗
                    </a>
                  </div>
                </div>
              </div>
            </div>

            <div className="max-w-[1440px] w-full mx-auto pt-8 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.22em] text-paper/40">
              <span>Bengaluru, Karnataka · BMSIT&M</span>
              <span>Press Esc to close</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
