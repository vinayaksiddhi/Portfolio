'use client'

import React, { useEffect, useRef, useCallback } from 'react'
import Lenis from '@studio-freight/lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export const SmoothScrollContext = React.createContext({
  lenisRef: { current: null },
  scrollTo: () => {},
  stopScroll: () => {},
  startScroll: () => {},
})

export function SmoothScrollProvider({ children }) {
  const lenisRef = useRef(null)

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced) {
      return undefined
    }

    const lenisInstance = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      touchMultiplier: 1.5,
    })

    lenisInstance.on('scroll', ScrollTrigger.update)

    const onTick = (time) => {
      lenisInstance.raf(time * 1000)
    }

    gsap.ticker.add(onTick)
    gsap.ticker.lagSmoothing(0)
    lenisRef.current = lenisInstance

    return () => {
      gsap.ticker.remove(onTick)
      lenisInstance.destroy()
      lenisRef.current = null
    }
  }, [])

  const scrollTo = useCallback((target) => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, { offset: -64, duration: 1.1 })
      return
    }
    if (typeof target === 'string') {
      document.querySelector(target)?.scrollIntoView({ behavior: 'smooth' })
    } else if (typeof target === 'number') {
      window.scrollTo({ top: target, behavior: 'smooth' })
    }
  }, [])

  const stopScroll = useCallback(() => {
    lenisRef.current?.stop()
  }, [])

  const startScroll = useCallback(() => {
    lenisRef.current?.start()
  }, [])

  return (
    <SmoothScrollContext.Provider value={{ lenisRef, scrollTo, stopScroll, startScroll }}>
      {children}
    </SmoothScrollContext.Provider>
  )
}
