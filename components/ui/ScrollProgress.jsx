'use client'

import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import { motion, useScroll, useSpring } from 'framer-motion'

const SECTION_IDS = [
  'hero',
  'about',
  'skills',
  'experience',
  'hackathons',
  'achievements',
  'certifications',
  'projects',
  'beyond',
  'contact',
]

export default function ScrollProgress() {
  const pathname = usePathname()
  const isHome = pathname === '/'
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, { stiffness: 180, damping: 28 })
  const [activeIndex, setActiveIndex] = useState('01')

  useEffect(() => {
    if (!isHome) return undefined
    const observers = []
    SECTION_IDS.forEach((id, idx) => {
      const el = document.getElementById(id)
      if (!el) return
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              setActiveIndex(String(idx + 1).padStart(2, '0'))
            }
          })
        },
        { rootMargin: '-40% 0px -45% 0px', threshold: 0 }
      )
      observer.observe(el)
      observers.push(observer)
    })

    return () => observers.forEach((obs) => obs.disconnect())
  }, [isHome])

  return (
    <>
      <motion.div
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 h-[2px] bg-vermilion z-[160] origin-left"
        style={{ scaleX }}
      />
      {isHome && (
        <div
          aria-hidden="true"
          className="hidden xl:flex fixed right-6 bottom-6 z-[110] items-center gap-2 font-mono text-[10px] tracking-[0.2em] uppercase bg-paper/90 text-ink border border-rule-strong px-2.5 py-1.5"
        >
          <span className="inline-block w-1.5 h-1.5 bg-vermilion" />
          <span className="tabular-nums">{activeIndex}</span>
          <span className="text-pencil">/ 10</span>
        </div>
      )}
    </>
  )
}
