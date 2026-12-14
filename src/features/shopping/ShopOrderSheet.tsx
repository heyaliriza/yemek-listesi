import { useMutation, useQueryClient } from '@tanstack/react-query'
import { ArrowDown, ArrowUp } from 'lucide-react'
import { useState } from 'react'
import { Sheet } from '@/components/Sheet'
import { useToast } from '@/components/Toast'
import { ui } from '@/components/ui'
import { useHousehold } from '@/data/household'
import { useOnline } from '@/hooks/useOnline'
import { tr } from '@/i18n/tr'
import { cn } from '@/lib/cn'
import { SHOP_CATEGORIES, SHOP_CATEGORY_EMOJI, shopCategoryLabel, type ShopCategory } from '@/lib/enums'
import { effectiveShopOrder } from '@/lib/shopping'
import { supabase } from '@/lib/supabase'

/** Reyonları marketteki dolaşma sırasına dizme (hane ayarı). */
export function ShopOrderSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { household } = useHousehold()
  const qc = useQueryClient()
  const toast = useToast()
  const online = useOnline()
  const [order, setOrder] = useState<ShopCategory[]>(() => effectiveShopOrder(household.shop_order))

  const save = useMutation({
    mutationFn: async (next: ShopCategory[] | null) => {
      const { error } = await supabase.from('households').update({ shop_order: next }).eq('id', household.id)
      if (error) throw error
    },
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ['household'] })
      toast.show(tr.shopping.orderSaved)
      onClose()
    },
    onError: () => toast.error(tr.errors.saveFailed),
  })

  const move = (index: number, delta: number) =>
    setOrder((list) => {
      const next = [...list]
      const [item] = next.splice(index, 1)
      next.splice(index + delta, 0, item)
      return next
    })

  const isDefault = order.every((c, i) => c === SHOP_CATEGORIES[i])

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={tr.shopping.orderTitle}
      footer={
        <button
          type="button"
          className={cn(ui.btnPrimary, 'w-full')}
          disabled={!online || save.isPending}
          onClick={() => save.mutate(isDefault ? null : order)}
        >
          {save.isPending ? tr.common.saving : tr.common.save}
        </button>
      }
    >
      <p className="mb-3 text-sm text-muted">{tr.shopping.orderHint}</p>
      <ol className={cn(ui.card, 'divide-y divide-line')} aria-label={tr.shopping.order}>
        {order.map((category, i) => {
          const label = shopCategoryLabel(category)
          return (
            <li key={category} className="flex min-h-14 items-center gap-2 pl-3">
              <span className="w-5 text-sm text-muted tabular-nums">{i + 1}</span>
              <span aria-hidden>{SHOP_CATEGORY_EMOJI[category]}</span>
              <span className="flex-1 font-medium">{label}</span>
              <button
                type="button"
                className={ui.iconBtn}
                aria-label={tr.shopping.moveUp(label)}
                disabled={i === 0}
                onClick={() => move(i, -1)}
              >
                <ArrowUp className="size-5" aria-hidden />
              </button>
              <button
                type="button"
                className={ui.iconBtn}
                aria-label={tr.shopping.moveDown(label)}
                disabled={i === order.length - 1}
                onClick={() => move(i, 1)}
              >
                <ArrowDown className="size-5" aria-hidden />
              </button>
            </li>
          )
        })}
      </ol>
      {!isDefault && (
        <button type="button" className={cn(ui.btnGhost, 'mt-2 w-full')} onClick={() => setOrder([...SHOP_CATEGORIES])}>
          {tr.shopping.orderReset}
        </button>
      )}
    </Sheet>
  )
}
