import { useState, type FormEvent } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router'
import { Logo } from '@/components/Logo'
import { ui } from '@/components/ui'
import { tr } from '@/i18n/tr'
import { cn } from '@/lib/cn'
import { supabase } from '@/lib/supabase'
import { useAuth } from './AuthProvider'

interface LocationState {
  from?: string
  error?: 'noAccess'
}

/**
 * Giriş yapmamış biri yalnızca logo ve formu görür: uygulama hakkında bilgi, kayıt ya da
 * "şifremi unuttum" bağlantısı yok.
 */
export function LoginPage() {
  const { session } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const state = (location.state ?? {}) as LocationState

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(state.error === 'noAccess' ? tr.auth.noAccess : null)

  if (session) return <Navigate to={state.from ?? '/bugun'} replace />

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    setBusy(true)
    setError(null)
    const { error: signInError } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
    setBusy(false)
    if (signInError) {
      setError(signInError.status === 400 || signInError.code === 'invalid_credentials' ? tr.auth.invalid : tr.auth.generic)
      return
    }
    navigate(state.from ?? '/bugun', { replace: true })
  }

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center px-6 pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]">
      <Logo className="mb-10 size-20" />
      <form className="w-full max-w-sm space-y-4" onSubmit={(e) => void onSubmit(e)}>
        <label className="block">
          <span className={ui.label}>{tr.auth.email}</span>
          <input
            className={ui.input}
            type="email"
            inputMode="email"
            autoComplete="username"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>
        <label className="block">
          <span className={ui.label}>{tr.auth.password}</span>
          <input
            className={ui.input}
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>
        {error && (
          <p role="alert" className="text-sm font-medium text-danger">
            {error}
          </p>
        )}
        <button type="submit" className={cn(ui.btnPrimary, 'w-full')} disabled={busy}>
          {busy ? tr.auth.signingIn : tr.auth.signIn}
        </button>
      </form>
    </main>
  )
}
