import { notFound } from 'next/navigation'
import { getJournalYearData } from '@/lib/journal-data'
import JournalRecapClient from '@/components/journal/JournalRecapClient'

export const revalidate = 300

export async function generateMetadata({ params }: { params: Promise<{ year: string }> }) {
  const { year } = await params
  const yr = Number(year)
  if (!/^\d{4}$/.test(year) || !Number.isInteger(yr)) {
    return { title: 'Recap Not Found — The Journal' }
  }
  return {
    title: `${yr} Year in Review — The Journal`,
    description: `An automatically generated visual recap of photographs, travels, essays, and memories from ${yr}.`,
  }
}

export default async function JournalYearRecapPage({
  params,
}: {
  params: Promise<{ year: string }>
}) {
  const { year } = await params
  if (!/^\d{4}$/.test(year)) notFound()
  const yr = Number(year)

  const data = await getJournalYearData(yr)
  if (!data || !data.settings.visible) notFound()

  return <JournalRecapClient data={data} />
}
