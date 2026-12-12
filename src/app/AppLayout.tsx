import { Outlet } from 'react-router'
import { OfflineBanner } from '@/components/OfflineBanner'
import { TabBar } from '@/components/TabBar'
import { useHousehold } from '@/data/household'
import { useRealtimeSync } from '@/data/realtime'
import { PlanSheetsProvider } from '@/features/plan/PlanSheets'

/** Giriş yapılmış kabuk: içerik, alt sekme çubuğu, realtime ve plan panelleri */
export function AppLayout() {
  const { household, me } = useHousehold()
  useRealtimeSync(household.id, me.user_id)

  return (
    <PlanSheetsProvider>
      <OfflineBanner />
      <main className="min-h-dvh pb-[calc(4.5rem+env(safe-area-inset-bottom))]">
        <Outlet />
      </main>
      <TabBar />
    </PlanSheetsProvider>
  )
}
