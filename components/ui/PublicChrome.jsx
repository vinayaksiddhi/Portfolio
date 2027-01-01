'use client'

import { usePathname } from 'next/navigation'
import Cursor from './Cursor'
import Preloader from './Preloader'
import ScrollProgress from './ScrollProgress'
import Navbar from './Navbar'

export default function PublicChrome() {
  const pathname = usePathname()
  if (pathname?.startsWith('/admin')) {
    return null
  }

  return (
    <>
      <Preloader />
      <Cursor />
      <ScrollProgress />
      <Navbar />
    </>
  )
}
