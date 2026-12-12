import { createClient } from '@supabase/supabase-js'
import type { Database } from '@/types/database'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

if (!url || !key) {
  throw new Error('VITE_SUPABASE_URL ve VITE_SUPABASE_PUBLISHABLE_KEY tanımlı olmalı (.env.local).')
}

/**
 * Oturum localStorage'da kalıcı tutulur ve refresh token ile yenilenir: aylarca tekrar giriş istemez.
 * Magic link kullanılmadığı için URL'den oturum okunmaz.
 */
export const supabase = createClient<Database>(url, key, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: false,
    storageKey: 'sofra.auth',
  },
})
