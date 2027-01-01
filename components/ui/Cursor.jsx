'use client'

import { useEffect, useState, useSyncExternalStore } from 'react'
import { motion, useMotionValue, useSpring } from 'framer-motion'

const subscribeNoop = () => () => {}
const getFinePointer = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(pointer: fine)').matches &&
  !window.matchMedia('(prefers-reduced-motion: reduce)').matches
const getServerSnapshot = () => false

export default function Cursor() {
  const enabled = useSyncExternalStore(subscribeNoop, getFinePointer, getServerSnapshot)
  const [label, setLabel] = useState('')
  const [isActive, setIsActive] = useState(false)
  const [visible, setVisible] = useState(false)

  const rawX = useMotionValue(-100)
  const rawY = useMotionValue(-100)
  const ringX = useSpring(rawX, { stiffness: 320, damping: 32, mass: 0.5 })
  const ringY = useSpring(rawY, { stiffness: 320, damping: 32, mass: 0.5 })

  useEffect(() => {
    if (!enabled) return undefined

    document.body.classList.add('has-custom-cursor')

    const onMove = (e) => {
      rawX.set(e.clientX)
      rawY.set(e.clientY)
      setVisible(true)
    }

    const onOver = (e) => {
      const target = e.target
      const labeled = target.closest?.('[data-cursor]')
      if (labeled) {
        setLabel(labeled.getAttribute('data-cursor') || '')
        setIsActive(true)
        return
      }
      if (target.closest?.('a, button, [role="button"]')) {
        setLabel('')
        setIsActive(true)
        return
      }
      setLabel('')
      setIsActive(false)
    }

    const onLeave = () => setVisible(false)

    window.addEventListener('mousemove', onMove, { passive: true })
    window.addEventListener('mouseover', onOver, { passive: true })
    document.addEventListener('mouseleave', onLeave)

    return () => {
      document.body.classList.remove('has-custom-cursor')
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseover', onOver)
      document.removeEventListener('mouseleave', onLeave)
    }
  }, [enabled, rawX, rawY])

  if (!enabled) return null

  return (
    <>
      <motion.div
        aria-hidden="true"
        className="fixed top-0 left-0 pointer-events-none z-[180] -translate-x-1/2 -translate-y-1/2 rounded-full bg-vermilion mix-blend-difference"
        style={{ x: rawX, y: rawY }}
        animate={{
          width: isActive ? 0 : 8,
          height: isActive ? 0 : 8,
          opacity: visible ? 1 : 0,
        }}
        transition={{ duration: 0.16 }}
      />
      <motion.div
        aria-hidden="true"
        className="fixed top-0 left-0 pointer-events-none z-[179] -translate-x-1/2 -translate-y-1/2 flex items-center justify-center rounded-full"
        style={{ x: ringX, y: ringY }}
        animate={{
          width: label ? 92 : isActive ? 44 : 28,
          height: label ? 32 : isActive ? 44 : 28,
          borderRadius: label ? 2 : 999,
          opacity: visible ? 1 : 0,
          backgroundColor: label ? '#d13b22' : 'transparent',
          borderWidth: label ? 0 : 1,
          borderColor: isActive ? '#d13b22' : 'rgba(17, 16, 14, 0.45)',
        }}
        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
      >
        {label && (
          <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-paper whitespace-nowrap px-2">
            {label}
          </span>
        )}
      </motion.div>
    </>
  )
}
