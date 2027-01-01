import type { ReactNode } from 'react'
import { computeYearSummaries, getPublishedJournalBundle } from '@/lib/journal-data'
import JournalSubNav from '@/components/journal/JournalSubNav'

export const revalidate = 300

export const metadata = {
  title: 'The Journal — Siddhi Vinayak',
  description:
    'Personal photography archive, travel diaries, essays, everyday moments, and automatic yearly recaps by Siddhi Vinayak.',
}

export default async function JournalLayout({ children }: { children: ReactNode }) {
  const bundle = await getPublishedJournalBundle()
  const years = computeYearSummaries(bundle).map((y) => y.year)

  return (
    <div className="min-h-screen bg-paper text-ink pt-16">
      <JournalSubNav years={years} />
      {children}
    </div>
  )
}
