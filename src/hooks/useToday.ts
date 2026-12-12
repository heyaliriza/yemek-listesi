import { useEffect, useState } from 'react'
import { todayISO, type ISODate } from '@/lib/date'

/** İstanbul'a göre bugünün tarihi; gece yarısı ve uygulamaya dönüşte güncellenir. */
export function useToday(): ISODate {
  const [today, setToday] = useState(() => todayISO())

  useEffect(() => {
    const update = () => setToday(todayISO())
    const timer = window.setInterval(update, 60_000)
    document.addEventListener('visibilitychange', update)
    return () => {
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', update)
    }
  }, [])

  return today
}
