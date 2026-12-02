import { Trash2 } from 'lucide-react'
import { useToast } from '../context/ToastContext'
import { useCart } from '../store/cartStore'
import type { CartItem as CartItemType } from '../types'
import { Badge } from './Badge'
import { MedicineIcon } from './MedicineIcon'
import { QuantityStepper } from './QuantityStepper'

export function CartItem({ item }: { item: CartItemType }) {
  const { removeItem, isPending } = useCart()
  const { push } = useToast()
  const { medicine, quantity } = item

  return (
    <div className="flex gap-3 rounded-2xl bg-white p-3 shadow-sm">
      <MedicineIcon kind={medicine.image} className="h-[72px] w-[72px] shrink-0 rounded-2xl" />
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="font-bold text-navy">{medicine.name}</p>
            <p className="text-xs text-muted">{medicine.generic_name}</p>
            {medicine.prescription_required && (
              <span className="mt-1 inline-block">
                <Badge tone="rx">Schedule H</Badge>
              </span>
            )}
            {medicine.stock < 1 && (
              <span className="mt-1 inline-block">
                <Badge tone="warn">Out of stock</Badge>
              </span>
            )}
          </div>
          <button
            type="button"
            disabled={isPending(medicine.id)}
            onClick={async () => {
              const result = await removeItem(medicine)
              if (!result.ok) push(result.message, 'error')
            }}
            className="text-slate-400 hover:text-rose-500 disabled:opacity-50"
            aria-label={`Remove ${medicine.name}`}
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
        <div className="mt-3 flex items-center justify-between">
          <QuantityStepper medicine={medicine} variant="row" />
          <p className="font-extrabold text-navy">₹{medicine.price * quantity}</p>
        </div>
      </div>
    </div>
  )
}
