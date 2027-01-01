'use client'

import { useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'

export default function MagneticButton({
  children,
  className,
  variant = 'primary',
  ...props
}) {
  const [position, setPosition] = useState({ x: 0, y: 0 })
  const ref = useRef(null)

  const handleMouseMove = (e) => {
    if (!ref.current) return
    const rect = ref.current.getBoundingClientRect()
    const x = (e.clientX - (rect.left + rect.width / 2)) * 0.18
    const y = (e.clientY - (rect.top + rect.height / 2)) * 0.22
    setPosition({ x, y })
  }

  const handleMouseLeave = () => setPosition({ x: 0, y: 0 })

  const variants = {
    primary:
      'bg-ink text-paper border border-ink hover:border-vermilion',
    secondary:
      'bg-transparent text-ink border border-rule-strong hover:border-ink',
    light:
      'bg-paper text-ink border border-paper hover:border-vermilion',
    ghostLight:
      'bg-transparent text-paper border border-rule-light-strong hover:border-paper',
  }

  const fillVariants = {
    primary: 'bg-vermilion',
    secondary: 'bg-ink',
    light: 'bg-vermilion',
    ghostLight: 'bg-paper',
  }

  return (
    <motion.button
      ref={ref}
      suppressHydrationWarning
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      animate={{ x: position.x, y: position.y }}
      transition={{ type: 'spring', stiffness: 220, damping: 18 }}
      className={cn(
        'relative inline-flex items-center justify-center gap-2.5 px-6 py-3.5 font-mono text-[11px] uppercase tracking-[0.2em] overflow-hidden group transition-colors duration-300',
        variants[variant] || variants.primary,
        className
      )}
      {...props}
    >
      <span
        className={cn(
          'relative z-10 inline-flex items-center gap-2.5 transition-colors duration-300',
          variant === 'secondary' && 'group-hover:text-paper',
          variant === 'ghostLight' && 'group-hover:text-ink',
          variant === 'light' && 'group-hover:text-paper'
        )}
      >
        {children}
      </span>
      <span
        aria-hidden="true"
        className={cn(
          'absolute inset-0 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]',
          fillVariants[variant] || fillVariants.primary
        )}
      />
    </motion.button>
  )
}
