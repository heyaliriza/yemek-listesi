import { useEffect, useState } from 'react'

/** Pişirirken ekran kararmasın. iOS 16.4+ ve Android Chrome destekler; desteklemeyen tarayıcıda sessizce geçer. */
export function useWakeLock(): boolean {
  const [active, setActive] = useState(false)

  useEffect(() => {
    if (!('wakeLock' in navigator)) return
    let lock: WakeLockSentinel | null = null
    let cancelled = false

    const request = async () => {
      if (document.visibilityState !== 'visible' || lock) return
      try {
        lock = await navigator.wakeLock.request('screen')
        if (cancelled) {
          void lock.release()
          return
        }
        setActive(true)
        lock.addEventListener('release', () => {
          lock = null
          setActive(false)
        })
      } catch {
        setActive(false)
      }
    }

    // Uygulamadan çıkıp dönünce kilit düşer; yeniden iste.
    const onVisibility = () => void request()
    void request()
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      cancelled = true
      document.removeEventListener('visibilitychange', onVisibility)
      void lock?.release()
    }
  }, [])

  return active
}
