import Link from 'next/link'
import { ArrowRight, Plus, ExternalLink, Clock } from 'lucide-react'
import { getAdminOverview } from '@/lib/admin-queries'
import { requireAdminPage } from '@/lib/auth-guard'

export const dynamic = 'force-dynamic'

export default async function AdminOverviewPage() {
  const session = await requireAdminPage()
  const { stats, recentLogs } = await getAdminOverview()

  const cards = [
    { label: 'Projects', value: stats.projectsTotal, sub: `${stats.projectsPublished} live · ${stats.projectsDrafts} draft`, href: '/admin/projects' },
    { label: 'Featured Builds', value: stats.projectsFeatured, sub: 'Highlighted in portfolio', href: '/admin/projects' },
    { label: 'Skills', value: stats.skillsTotal, sub: 'Across 3 disciplines', href: '/admin/skills' },
    { label: 'Experience', value: stats.expTotal, sub: 'Leadership & roles', href: '/admin/experience' },
    { label: 'Hackathons', value: stats.hackTotal, sub: 'Sprint logs', href: '/admin/hackathons' },
    { label: 'Achievements', value: stats.achTotal, sub: 'Milestones recorded', href: '/admin/achievements' },
    { label: 'Certifications', value: stats.certTotal, sub: 'Credentials archived', href: '/admin/certifications' },
    { label: 'Interests', value: stats.beyondTotal, sub: 'Beyond code tags', href: '/admin/beyond' },
  ]

  return (
    <div className="space-y-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-rule-strong">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-vermilion mb-2">
            Overview · Studio CMS
          </p>
          <h1 className="font-sans text-3xl md:text-4xl font-semibold tracking-[-0.03em] text-ink">
            Welcome back,{' '}
            <span className="font-serif italic font-normal text-vermilion">
              {session.user.name.split(' ')[0]}.
            </span>
          </h1>
          <p className="font-sans text-sm text-graphite mt-1">
            All published changes sync to the live portfolio automatically via on-demand revalidation.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link
            href="/admin/projects"
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-ink text-paper font-mono text-[10px] uppercase tracking-[0.2em] hover:bg-vermilion transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            Manage Projects
          </Link>
          <Link
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2.5 border border-rule-strong bg-sheet font-mono text-[10px] uppercase tracking-[0.2em] text-ink hover:bg-stone transition-colors"
          >
            Live Site
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Stat Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-t border-l border-rule-strong">
        {cards.map((c) => (
          <Link
            key={c.label}
            href={c.href}
            className="border-r border-b border-rule-strong bg-sheet p-5 hover:bg-ink hover:text-paper transition-colors group flex flex-col justify-between gap-4"
          >
            <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.2em]">
              <span className="text-pencil group-hover:text-paper/60">{c.label}</span>
              <ArrowRight className="w-3.5 h-3.5 text-vermilion opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
            <div>
              <p className="font-sans text-4xl font-semibold tracking-[-0.04em] tabular-nums">
                {String(c.value).padStart(2, '0')}
              </p>
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-pencil group-hover:text-paper/60 mt-1">
                {c.sub}
              </p>
            </div>
          </Link>
        ))}
      </div>

      {/* Quick Actions + Recent Updates */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 bg-sheet border border-rule-strong p-6 space-y-4">
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-vermilion pb-3 border-b border-rule">
            Quick Actions
          </p>
          <div className="divide-y divide-rule">
            {[
              { href: '/admin/projects', label: 'Add or edit a project showcase' },
              { href: '/admin/achievements', label: 'Record a new achievement or award' },
              { href: '/admin/certifications', label: 'Upload a new certificate image' },
              { href: '/admin/profile', label: 'Update bio, availability, or social links' },
              { href: '/admin/settings', label: 'Check env status or revalidate cache' },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="py-3 flex items-center justify-between gap-3 text-sm font-sans text-ink hover:text-vermilion transition-colors group"
              >
                <span>{item.label}</span>
                <ArrowRight className="w-4 h-4 text-pencil group-hover:text-vermilion group-hover:translate-x-1 transition-all shrink-0" />
              </Link>
            ))}
          </div>
        </div>

        <div className="lg:col-span-7 bg-sheet border border-rule-strong p-6 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-rule">
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-vermilion">
              Recent Updates
            </p>
            <Clock className="w-3.5 h-3.5 text-pencil" />
          </div>

          {recentLogs.length === 0 ? (
            <p className="font-sans text-sm text-graphite py-6">
              No edits recorded yet. Changes you make in any module will appear here.
            </p>
          ) : (
            <ul className="divide-y divide-rule">
              {recentLogs.map((log) => (
                <li key={log.id} className="py-3 flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="font-sans text-sm text-ink truncate">{log.summary}</p>
                    <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-pencil mt-0.5">
                      {log.entityType} · {log.action}
                    </p>
                  </div>
                  <span className="font-mono text-[10px] text-pencil shrink-0">
                    {new Date(log.createdAt).toLocaleDateString('en-IN', {
                      month: 'short',
                      day: 'numeric',
                    })}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  )
}
