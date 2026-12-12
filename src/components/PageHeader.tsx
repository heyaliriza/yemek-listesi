import { ChevronLeft } from 'lucide-react'
import type { ReactNode } from 'react'
import { useNavigate } from 'react-router'
import { tr } from '@/i18n/tr'
import { ui } from './ui'

interface PageHeaderProps {
  title: ReactNode
  eyebrow?: ReactNode
  /** Geri düğmesi gösterilsin mi; verilirse gidilecek adres */
  back?: string | true
  actions?: ReactNode
}

export function PageHeader({ title, eyebrow, back, actions }: PageHeaderProps) {
  const navigate = useNavigate()
  return (
    <header className="flex items-center gap-1 px-4 pt-[calc(0.75rem+env(safe-area-inset-top))] pb-3">
      {back && (
        <button
          type="button"
          className={`${ui.iconBtn} -ml-2`}
          aria-label={tr.common.back}
          onClick={() => (back === true ? navigate(-1) : navigate(back))}
        >
          <ChevronLeft className="size-6" aria-hidden />
        </button>
      )}
      <div className="min-w-0 flex-1">
        {eyebrow && <p className="text-sm font-medium text-accent">{eyebrow}</p>}
        <h1 className="truncate text-2xl font-bold tracking-tight">{title}</h1>
      </div>
      {actions && <div className="flex items-center gap-1">{actions}</div>}
    </header>
  )
}
