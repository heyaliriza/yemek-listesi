import { Navigate, useLocation } from 'react-router'
import { Splash } from '@/components/States'
import { HouseholdProvider } from '@/data/household'
import { useAuth } from '@/features/auth/AuthProvider'
import { AppLayout } from './AppLayout'

/** Oturum yoksa giriş sayfasına; varsa hane üyeliğini doğrulayıp kabuğu açar. */
export function RequireAuth() {
  const { session, loading } = useAuth()
  const location = useLocation()

  if (loading) return <Splash />
  if (!session) {
    return <Navigate to="/giris" replace state={{ from: location.pathname + location.search }} />
  }
  return (
    <HouseholdProvider key={session.user.id} userId={session.user.id}>
      <AppLayout />
    </HouseholdProvider>
  )
}
