import { X } from 'lucide-react'
import { useEffect, useId, useLayoutEffect, useRef, type ReactNode, type RefObject } from 'react'
import { tr } from '@/i18n/tr'
import { ui } from './ui'

interface SheetProps {
  open: boolean
  onClose: () => void
  title: ReactNode
  children: ReactNode
  footer?: ReactNode
  /** Açılınca odaklanacak alan (örn. arama kutusu) */
  initialFocusRef?: RefObject<HTMLElement | null>
}

/**
 * Alttan açılan panel. Yerel <dialog> kullanır: odak kapanı, Esc ve ekran okuyucu desteği hazır gelir.
 * Klavye açılınca (iOS) panel klavyenin üstüne taşınır, böylece "Ekle" düğmesi görünür kalır.
 */
export function Sheet({ open, onClose, title, children, footer, initialFocusRef }: SheetProps) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  // Dokunuşla aynı olay içinde açılsın ki iOS klavyeyi göstersin.
  useLayoutEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) {
      // showModal ilk odağı autofocus'lu öğeye verir; yoksa kapat düğmesine giderdi.
      initialFocusRef?.current?.setAttribute('autofocus', '')
      dialog.showModal()
      initialFocusRef?.current?.focus()
    } else if (!open && dialog.open) {
      dialog.close()
    }
  }, [open, initialFocusRef])

  useEffect(() => {
    if (!open) return
    const dialog = ref.current
    const viewport = window.visualViewport
    const root = document.documentElement
    const previousOverflow = root.style.overflow
    root.style.overflow = 'hidden'

    const update = () => {
      if (!dialog || !viewport) return
      const keyboard = Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop)
      dialog.style.setProperty('--sheet-bottom', `${keyboard}px`)
      dialog.style.setProperty('--sheet-max', `${viewport.height}px`)
    }
    update()
    viewport?.addEventListener('resize', update)
    viewport?.addEventListener('scroll', update)
    return () => {
      root.style.overflow = previousOverflow
      viewport?.removeEventListener('resize', update)
      viewport?.removeEventListener('scroll', update)
    }
  }, [open])

  return (
    <dialog
      ref={ref}
      className="sheet"
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      {open && (
        <>
          <div className="flex shrink-0 items-center gap-2 px-4 pt-2">
            <h2 id={titleId} className="min-w-0 flex-1 truncate text-lg font-semibold">
              {title}
            </h2>
            <button type="button" className={ui.iconBtn} aria-label={tr.common.close} onClick={onClose}>
              <X className="size-5" aria-hidden />
            </button>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-4">{children}</div>
          {footer && (
            <div className="shrink-0 border-t border-line px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
              {footer}
            </div>
          )}
          {!footer && <div className="h-[env(safe-area-inset-bottom)] shrink-0" />}
        </>
      )}
    </dialog>
  )
}
