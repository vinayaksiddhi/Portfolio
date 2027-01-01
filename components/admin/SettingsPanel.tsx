'use client'

import { useState } from 'react'
import { RefreshCw, ShieldCheck, AlertCircle, CheckCircle2 } from 'lucide-react'
import { triggerRevalidateAction } from '@/actions/admin'
import { useToast } from './ToastProvider'

interface EnvCheck {
  key: string
  label: string
  configured: boolean
}

export default function SettingsPanel({
  adminEmail,
  envChecks,
}: {
  adminEmail: string
  envChecks: EnvCheck[]
}) {
  const { notify } = useToast()
  const [refreshing, setRefreshing] = useState(false)

  const handleRevalidate = async () => {
    setRefreshing(true)
    const res = await triggerRevalidateAction()
    setRefreshing(false)
    if (!res.ok) {
      notify(res.error, 'error')
      return
    }
    notify(res.message)
  }

  return (
    <div className="space-y-8">
      <div className="pb-6 border-b border-rule-strong">
        <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-vermilion mb-2">
          Module 09 · System &amp; Cache
        </p>
        <h1 className="font-sans text-3xl md:text-4xl font-semibold tracking-[-0.03em] text-ink">
          Settings
        </h1>
      </div>

      {/* Session Card */}
      <div className="bg-sheet border border-rule-strong p-6 space-y-3">
        <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-forest">
          <ShieldCheck className="w-4 h-4" />
          <span>Active Administrator Session</span>
        </div>
        <p className="font-sans text-lg font-medium text-ink">{adminEmail}</p>
        <p className="font-sans text-sm text-graphite leading-relaxed">
          Public account registration is hard-disabled in both Better Auth configuration and the
          authentication route handler. Only the email matching <code className="font-mono">ADMIN_EMAIL</code> with
          role <code className="font-mono">admin</code> can access protected routes, actions, or uploads.
        </p>
      </div>

      {/* Environment Status (never prints secret values!) */}
      <div className="bg-sheet border border-rule-strong">
        <div className="px-6 py-4 border-b border-rule font-mono text-[10px] uppercase tracking-[0.2em] text-graphite">
          Server Environment Health
        </div>
        <ul className="divide-y divide-rule">
          {envChecks.map((check) => (
            <li key={check.key} className="px-6 py-4 flex items-center justify-between gap-4">
              <div>
                <p className="font-mono text-xs text-ink">{check.key}</p>
                <p className="font-sans text-xs text-pencil mt-0.5">{check.label}</p>
              </div>
              {check.configured ? (
                <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-forest">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Configured
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-vermilion">
                  <AlertCircle className="w-3.5 h-3.5" /> Missing
                </span>
              )}
            </li>
          ))}
        </ul>
      </div>

      {/* Manual Revalidation */}
      <div className="bg-sheet border border-rule-strong p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-sans text-lg font-medium text-ink">Public Portfolio Cache</h2>
          <p className="font-sans text-sm text-graphite mt-1">
            Mutations automatically revalidate the public site. Use this to force an immediate refresh.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void handleRevalidate()}
          disabled={refreshing}
          className="inline-flex items-center gap-2 px-5 py-3 bg-ink text-paper font-mono text-[10px] uppercase tracking-[0.2em] hover:bg-vermilion transition-colors disabled:opacity-60 shrink-0"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
          Revalidate Now
        </button>
      </div>
    </div>
  )
}
