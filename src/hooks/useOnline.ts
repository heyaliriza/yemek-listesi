import { onlineManager } from '@tanstack/react-query'
import { useSyncExternalStore } from 'react'

/** TanStack Query ile aynı çevrimiçi bilgisi: çevrimdışıyken düzenleme kapatılır. */
export function useOnline(): boolean {
  return useSyncExternalStore(
    (onChange) => onlineManager.subscribe(onChange),
    () => onlineManager.isOnline(),
    () => true,
  )
}
