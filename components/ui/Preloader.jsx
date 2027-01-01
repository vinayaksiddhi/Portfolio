'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

export default function Preloader() {
  const [visible, setVisible] = useState(true)
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const alreadySeen = sessionStorage.getItem('sv_preloader_seen') === '1'

    let rafId
    let doneTimer

    if (prefersReduced || alreadySeen) {
      rafId = requestAnimationFrame(() => {
        setVisible(false)
        window.dispatchEvent(new CustomEvent('preloaderDone'))
      })
      return () => cancelAnimationFrame(rafId)
    }

    const start = performance.now()
    const duration = 900

    const step = (now) => {
      const elapsed = now - start
      const pct = Math.min(100, Math.round((elapsed / duration) * 100))
      setProgress(pct)
      if (pct < 100) {
        rafId = requestAnimationFrame(step)
      } else {
        sessionStorage.setItem('sv_preloader_seen', '1')
        doneTimer = setTimeout(() => {
          setVisible(false)
          window.dispatchEvent(new CustomEvent('preloaderDone'))
        }, 180)
      }
    }

    rafId = requestAnimationFrame(step)
    return () => {
      cancelAnimationFrame(rafId)
      if (doneTimer) clearTimeout(doneTimer)
    }
  }, [])

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ y: 0 }}
          exit={{ y: '-100%' }}
          transition={{ duration: 0.72, ease: [0.76, 0, 0.24, 1] }}
          className="fixed inset-0 z-[200] bg-ink text-paper flex flex-col justify-between p-6 md:p-12 pointer-events-auto"
          aria-hidden="true"
        >
          <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.22em] text-paper/60">
            <span>Portfolio Index</span>
            <span>Ver. 02 · Bengaluru</span>
          </div>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-vermilion mb-3">
                Loading Edition
              </p>
              <div className="font-sans text-[clamp(2.5rem,7vw,6rem)] font-medium leading-[0.9] tracking-[-0.04em]">
                Siddhi <span className="font-serif italic font-normal text-paper/90">Vinayak</span>
              </div>
            </div>
            <div className="font-mono text-[clamp(3rem,8vw,7rem)] leading-none tabular-nums text-paper/90">
              {String(progress).padStart(2, '0')}
              <span className="text-vermilion text-2xl align-top ml-1">%</span>
            </div>
          </div>

          <div className="w-full h-[1px] bg-paper/15 overflow-hidden">
            <motion.div
              className="h-full bg-vermilion origin-left"
              style={{ scaleX: progress / 100 }}
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
