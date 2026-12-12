import { createContext, use, useCallback, useMemo, useRef, useState, type ReactNode } from 'react'
import { cn } from '@/lib/cn'

interface ToastAction {
  label: string
  onClick: () => void
}

interface ToastOptions {
  action?: ToastAction
  tone?: 'info' | 'error'
  duration?: number
}

interface ToastItem extends Required<Pick<ToastOptions, 'tone' | 'duration'>> {
  id: number
  message: string
  action?: ToastAction
}

interface ToastApi {
  show: (message: string, options?: ToastOptions) => void
  error: (message: string) => void
}

const ToastContext = createContext<ToastApi | null>(null)

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([])
  const seq = useRef(0)

  const dismiss = useCallback((id: number) => setItems((xs) => xs.filter((x) => x.id !== id)), [])

  const show = useCallback(
    (message: string, options: ToastOptions = {}) => {
      const id = ++seq.current
      const item: ToastItem = {
        id,
        message,
        action: options.action,
        tone: options.tone ?? 'info',
        duration: options.duration ?? 5000,
      }
      setItems((xs) => [...xs.slice(-2), item])
      window.setTimeout(() => dismiss(id), item.duration)
    },
    [dismiss],
  )

  const api = useMemo<ToastApi>(() => ({ show, error: (m) => show(m, { tone: 'error' }) }), [show])

  return (
    <ToastContext value={api}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-[calc(4.75rem+env(safe-area-inset-bottom))] z-40 flex flex-col items-center gap-2 px-4"
      >
        {items.map((item) => (
          <div
            key={item.id}
            role={item.tone === 'error' ? 'alert' : 'status'}
            className={cn(
              'toast-in pointer-events-auto flex w-full max-w-md items-center gap-3 rounded-xl px-4 py-2 text-sm shadow-lg',
              item.tone === 'error' ? 'bg-danger text-white' : 'bg-fg text-bg',
            )}
          >
            <span className="flex-1 py-1.5">{item.message}</span>
            {item.action && (
              <button
                type="button"
                className="-my-1 min-h-11 rounded-lg px-3 font-semibold underline-offset-2 hover:underline"
                onClick={() => {
                  item.action?.onClick()
                  dismiss(item.id)
                }}
              >
                {item.action.label}
              </button>
            )}
          </div>
        ))}
      </div>
    </ToastContext>
  )
}

export function useToast(): ToastApi {
  const api = use(ToastContext)
  if (!api) throw new Error('useToast, ToastProvider içinde kullanılmalı')
  return api
}
