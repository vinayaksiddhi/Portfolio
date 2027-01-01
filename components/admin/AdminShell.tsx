'use client'

import { useState, type ReactNode } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
  LayoutDashboard,
  FolderKanban,
  Wrench,
  Briefcase,
  Zap,
  Award,
  BadgeCheck,
  Sparkles,
  UserRound,
  Settings,
  ArrowUpRight,
  LogOut,
  Menu,
  X,
  BookOpen,
  List,
  Camera,
  FolderOpen,
  Compass,
  PenLine,
  Coffee,
  CalendarRange,
} from 'lucide-react'
import { authClient } from '@/lib/auth-client'
import { ToastProvider, useToast } from './ToastProvider'

const PORTFOLIO_NAV = [
  { href: '/admin', label: 'Overview', icon: LayoutDashboard, exact: true },
  { href: '/admin/projects', label: 'Projects', icon: FolderKanban },
  { href: '/admin/skills', label: 'Skills', icon: Wrench },
  { href: '/admin/experience', label: 'Experience', icon: Briefcase },
  { href: '/admin/hackathons', label: 'Hackathons', icon: Zap },
  { href: '/admin/achievements', label: 'Achievements', icon: Award },
  { href: '/admin/certifications', label: 'Certifications', icon: BadgeCheck },
  { href: '/admin/beyond', label: 'Beyond Code', icon: Sparkles },
  { href: '/admin/profile', label: 'Profile & Socials', icon: UserRound },
  { href: '/admin/settings', label: 'Settings', icon: Settings },
]

const JOURNAL_NAV = [
  { href: '/admin/journal', label: 'Journal Home', icon: BookOpen, exact: true },
  { href: '/admin/journal/entries', label: 'All Entries', icon: List },
  { href: '/admin/journal/photography', label: 'Photography', icon: Camera },
  { href: '/admin/journal/albums', label: 'Albums', icon: FolderOpen },
  { href: '/admin/journal/travel', label: 'Travel Diaries', icon: Compass },
  { href: '/admin/journal/blogs', label: 'Blogs', icon: PenLine },
  { href: '/admin/journal/life-lately', label: 'Life Lately', icon: Coffee },
  { href: '/admin/journal/recaps', label: 'Yearly Recaps', icon: CalendarRange },
]

function ShellInner({
  adminEmail,
  adminName,
  children,
}: {
  adminEmail: string
  adminName: string
  children: ReactNode
}) {
  const pathname = usePathname()
  const router = useRouter()
  const { notify } = useToast()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [signingOut, setSigningOut] = useState(false)

  const handleSignOut = async () => {
    setSigningOut(true)
    try {
      await authClient.signOut({})
      router.push('/admin/login')
      router.refresh()
    } catch {
      notify('Could not sign out cleanly.', 'error')
      setSigningOut(false)
    }
  }

  const sidebarContent = (
    <div className="flex flex-col h-full justify-between">
      <div>
        {/* Brand */}
        <div className="px-5 h-16 border-b border-rule flex items-center justify-between">
          <Link href="/admin" className="flex items-center gap-3">
            <span className="inline-flex items-center justify-center w-7 h-7 bg-ink text-paper font-mono text-[10px] font-medium">
              SV
            </span>
            <div className="leading-tight">
              <p className="font-sans text-sm font-semibold tracking-[-0.02em] text-ink">
                Studio CMS
              </p>
              <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-pencil">
                Admin Index
              </p>
            </div>
          </Link>
          <button
            type="button"
            className="lg:hidden p-1.5 text-ink"
            onClick={() => setMobileOpen(false)}
            aria-label="Close sidebar"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="p-3 space-y-4 overflow-y-auto max-h-[calc(100vh-14rem)]" aria-label="Admin sections">
          <div className="space-y-0.5">
            <p className="px-3 pb-1 font-mono text-[9px] uppercase tracking-[0.22em] text-pencil">
              Portfolio
            </p>
            {PORTFOLIO_NAV.map((item) => {
              const Icon = item.icon
              const active = item.exact
                ? pathname === item.href
                : pathname?.startsWith(item.href)
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-3 px-3 py-2 font-mono text-[10px] uppercase tracking-[0.14em] border transition-colors ${
                    active
                      ? 'bg-ink text-paper border-ink'
                      : 'text-graphite border-transparent hover:bg-stone/70 hover:text-ink'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 shrink-0 ${active ? 'text-vermilion' : 'text-pencil'}`} />
                  <span className="truncate">{item.label}</span>
                </Link>
              )
            })}
          </div>

          <div className="space-y-0.5 pt-3 border-t border-rule">
            <p className="px-3 pb-1 font-mono text-[9px] uppercase tracking-[0.22em] text-vermilion">
              The Journal
            </p>
            {JOURNAL_NAV.map((item) => {
              const Icon = item.icon
              const active = item.exact
                ? pathname === item.href
                : pathname?.startsWith(item.href)
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-3 px-3 py-2 font-mono text-[10px] uppercase tracking-[0.14em] border transition-colors ${
                    active
                      ? 'bg-ink text-paper border-ink'
                      : 'text-graphite border-transparent hover:bg-stone/70 hover:text-ink'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 shrink-0 ${active ? 'text-vermilion' : 'text-pencil'}`} />
                  <span className="truncate">{item.label}</span>
                </Link>
              )
            })}
          </div>
        </nav>
      </div>

      {/* Footer / Session */}
      <div className="border-t border-rule p-4 space-y-3 bg-stone/35">
        <Link
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-between px-3 py-2 border border-rule-strong bg-paper font-mono text-[10px] uppercase tracking-[0.18em] text-ink hover:bg-ink hover:text-paper transition-colors"
        >
          <span>View Live Site</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>

        <div className="px-1">
          <p className="font-sans text-xs font-medium text-ink truncate">{adminName}</p>
          <p className="font-mono text-[10px] text-pencil truncate">{adminEmail}</p>
        </div>

        <button
          type="button"
          onClick={handleSignOut}
          disabled={signingOut}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 border border-rule-strong font-mono text-[10px] uppercase tracking-[0.18em] text-vermilion hover:bg-vermilion hover:text-paper hover:border-vermilion transition-colors disabled:opacity-50"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>{signingOut ? 'Signing Out…' : 'Sign Out'}</span>
        </button>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-paper text-ink flex">
      {/* Desktop Rail */}
      <aside className="hidden lg:block w-64 shrink-0 border-r border-rule bg-sheet sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-[220] lg:hidden flex">
          <div
            className="fixed inset-0 bg-ink/55"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-64 bg-sheet border-r border-rule h-full">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="lg:hidden h-14 border-b border-rule bg-sheet px-4 flex items-center justify-between sticky top-0 z-40">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-ink"
          >
            <Menu className="w-4 h-4" />
            <span>Menu</span>
          </button>
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-pencil">
            SV · Studio CMS
          </span>
        </header>

        <main className="flex-1 p-5 sm:p-8 lg:p-10 max-w-6xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  )
}

export default function AdminShell({
  adminEmail,
  adminName,
  children,
}: {
  adminEmail: string
  adminName: string
  children: ReactNode
}) {
  return (
    <ToastProvider>
      <ShellInner adminEmail={adminEmail} adminName={adminName}>
        {children}
      </ShellInner>
    </ToastProvider>
  )
}
