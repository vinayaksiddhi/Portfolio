'use client'

import { useState, type FormEvent } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { Loader2, Lock, AlertCircle, ArrowLeft } from 'lucide-react'
import { authClient } from '@/lib/auth-client'

export default function LoginForm({
  authConfigured,
  missingEnvVars,
}: {
  authConfigured: boolean
  missingEnvVars: string[]
}) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const nextPath = searchParams.get('next') || '/admin'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const safeNext = nextPath.startsWith('/admin') && !nextPath.startsWith('/admin/login')
    ? nextPath
    : '/admin'

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const result = await authClient.signIn.email({
        email: email.trim(),
        password,
        callbackURL: safeNext,
      })

      if (result.error) {
        setError(result.error.message || 'Invalid email or password.')
        setLoading(false)
        return
      }

      router.push(safeNext)
      router.refresh()
    } catch {
      setError('Unable to reach authentication service. Please verify server configuration.')
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-paper drafting-grid flex flex-col justify-between p-6 md:p-10">
      <div className="max-w-md w-full mx-auto flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.22em] text-graphite">
        <Link href="/" className="inline-flex items-center gap-2 hover:text-vermilion transition-colors">
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Portfolio
        </Link>
        <span>Private Access</span>
      </div>

      <div className="max-w-md w-full mx-auto my-auto py-12">
        <div className="bg-sheet border border-rule-strong p-7 md:p-9 relative">
          <div
            aria-hidden="true"
            className="w-14 h-3 bg-ochre/60 border border-ink/10 absolute -top-2 right-8 rotate-2"
          />

          <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.22em] text-vermilion mb-4">
            <Lock className="w-3.5 h-3.5" />
            <span>Administrator Sign-In</span>
          </div>

          <h1 className="font-sans text-3xl font-semibold tracking-[-0.03em] text-ink leading-tight mb-2">
            Studio <span className="font-serif italic font-normal text-vermilion">Console.</span>
          </h1>
          <p className="font-sans text-sm text-graphite leading-relaxed mb-7">
            Authorized administrator access only. Public registration is disabled.
          </p>

          {!authConfigured && (
            <div className="mb-6 p-4 border border-vermilion/40 bg-vermilion/5 space-y-2">
              <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-vermilion">
                <AlertCircle className="w-3.5 h-3.5" />
                <span>Environment Setup Required</span>
              </div>
              <p className="font-sans text-xs text-ink/80 leading-relaxed">
                Add the missing variables to <code className="font-mono">.env.local</code> (or Vercel project settings), then run migrations and <code className="font-mono">npm run db:provision-admin</code>:
              </p>
              <ul className="font-mono text-[10px] text-vermilion list-disc list-inside space-y-0.5">
                {missingEnvVars.map((v) => (
                  <li key={v}>{v}</li>
                ))}
              </ul>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="mb-5 p-3.5 border border-vermilion bg-vermilion/10 font-sans text-sm text-vermilion flex items-start gap-2.5"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label
                htmlFor="admin-email"
                className="block font-mono text-[10px] uppercase tracking-[0.2em] text-graphite mb-1.5"
              >
                Admin Email
              </label>
              <input
                id="admin-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@domain.com"
                className="w-full bg-paper border border-rule-strong px-4 py-3 font-sans text-sm text-ink placeholder:text-pencil/70 focus:border-vermilion focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block font-mono text-[10px] uppercase tracking-[0.2em] text-graphite mb-1.5"
              >
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full bg-paper border border-rule-strong px-4 py-3 font-sans text-sm text-ink placeholder:text-pencil/70 focus:border-vermilion focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading || !authConfigured}
              className="w-full inline-flex items-center justify-center gap-2.5 px-6 py-3.5 bg-ink text-paper font-mono text-[11px] uppercase tracking-[0.2em] hover:bg-vermilion transition-colors disabled:opacity-50"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{loading ? 'Verifying…' : 'Sign In →'}</span>
            </button>
          </form>
        </div>
      </div>

      <p className="text-center font-mono text-[10px] uppercase tracking-[0.2em] text-pencil">
        Secured with Better Auth · Session Cookie HttpOnly
      </p>
    </div>
  )
}
