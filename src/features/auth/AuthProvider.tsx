import type { Session } from '@supabase/supabase-js'
import { createContext, use, useEffect, useState, type ReactNode } from 'react'
import { clearLocalData } from '@/lib/queryClient'
import { supabase } from '@/lib/supabase'

interface AuthState {
  session: Session | null
  loading: boolean
}

const AuthContext = createContext<AuthState>({ session: null, loading: true })

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({ session: null, loading: true })

  useEffect(() => {
    let active = true
    supabase.auth.getSession().then(({ data }) => {
      if (active) setState({ session: data.session, loading: false })
    })
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setState((prev) =>
        // Token yenilemesinde aynı kullanıcı için gereksiz yeniden çizimden kaçın.
        prev.session?.user.id === session?.user.id && prev.session?.access_token === session?.access_token && !prev.loading
          ? prev
          : { session, loading: false },
      )
    })
    return () => {
      active = false
      data.subscription.unsubscribe()
    }
  }, [])

  return <AuthContext value={state}>{children}</AuthContext>
}

export function useAuth(): AuthState {
  return use(AuthContext)
}

/** Çıkış: oturumu ve telefondaki önbelleği siler. */
export async function signOut() {
  await supabase.auth.signOut({ scope: 'local' })
  clearLocalData()
}
