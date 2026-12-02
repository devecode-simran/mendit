import { Minus, Plus } from 'lucide-react'
import { useToast } from '../context/ToastContext'
import { CAP_MESSAGE, lineCap } from '../lib/cartMath'
import { useCart } from '../store/cartStore'
import { usePharmacyUi } from '../store/pharmacyUi'
import type { Medicine } from '../types'

export function QuantityStepper({
  medicine,
  variant = 'card',
}: {
  medicine: Medicine
  variant?: 'card' | 'row'
}) {
  const { quantityOf, isPending, addItem, setQuantity } = useCart()
  const { openSubstitute } = usePharmacyUi()
  const { push } = useToast()
  const quantity = quantityOf(medicine.id)
  const pending = isPending(medicine.id)
  const cap = lineCap(medicine)
  const atCap = quantity >= cap
  const outOfStock = medicine.stock < 1

  async function notify(result: Awaited<ReturnType<typeof addItem>>, addedFromZero = false) {
    if (result.ok) {
      if (addedFromZero) push('Added to cart')
      return
    }
    push(result.message, result.code === 'sync' ? 'error' : 'info')
  }

  if (outOfStock) {
    return (
      <button
        type="button"
        onClick={(event) => {
          event.preventDefault()
          event.stopPropagation()
          openSubstitute(medicine)
        }}
        className={
          variant === 'card'
            ? 'absolute right-2 top-[92px] z-10 inline-flex h-[30px] min-w-[54px] items-center justify-center rounded-md border-[1.5px] border-[#c2410c] bg-white px-2 text-[11px] font-bold text-[#c2410c] shadow-sm'
            : 'inline-flex h-10 min-w-[88px] items-center justify-center rounded-xl border-[1.5px] border-[#c2410c] bg-white px-4 text-sm font-bold text-[#c2410c]'
        }
      >
        SWAP
      </button>
    )
  }

  if (quantity < 1) {
    return (
      <button
        type="button"
        disabled={pending || cap < 1}
        onClick={async (event) => {
          event.preventDefault()
          event.stopPropagation()
          await notify(await addItem(medicine, 1), true)
        }}
        className={
          variant === 'card'
            ? 'absolute right-2 top-[92px] z-10 inline-flex h-[30px] min-w-[54px] items-center justify-center gap-0.5 rounded-md border-[1.5px] border-[#318616] bg-white text-[12px] font-bold text-[#318616] shadow-sm disabled:opacity-60'
            : 'inline-flex h-10 min-w-[88px] items-center justify-center rounded-xl border-[1.5px] border-[#318616] bg-white px-4 text-sm font-bold text-[#318616] disabled:opacity-60'
        }
      >
        ADD <Plus className="h-3 w-3" strokeWidth={3} />
      </button>
    )
  }

  const box =
    variant === 'card'
      ? 'absolute right-2 top-[92px] z-10 inline-flex h-[30px] items-center overflow-hidden rounded-md border-[1.5px] border-[#318616] bg-white text-[#318616] shadow-sm'
      : 'inline-flex h-10 items-center overflow-hidden rounded-xl border-[1.5px] border-[#318616] bg-white text-[#318616]'

  return (
    <div className={box} role="group" aria-label={`Quantity for ${medicine.name}`}>
      <button
        type="button"
        disabled={pending}
        className={variant === 'card' ? 'px-1.5 py-1 disabled:opacity-50' : 'px-3 py-2 disabled:opacity-50'}
        aria-label="Decrease quantity"
        onClick={async (event) => {
          event.preventDefault()
          event.stopPropagation()
          await notify(await setQuantity(medicine, quantity - 1))
        }}
      >
        <Minus className="h-3.5 w-3.5" strokeWidth={2.6} />
      </button>
      <span className={`min-w-5 text-center text-[12px] font-bold ${pending ? 'opacity-50' : ''}`}>{quantity}</span>
      <button
        type="button"
        disabled={pending}
        className={`${variant === 'card' ? 'px-1.5 py-1' : 'px-3 py-2'} ${atCap ? 'opacity-40' : ''} disabled:opacity-50`}
        aria-label="Increase quantity"
        onClick={async (event) => {
          event.preventDefault()
          event.stopPropagation()
          if (atCap) {
            push(CAP_MESSAGE, 'info')
            return
          }
          await notify(await addItem(medicine, 1))
        }}
      >
        <Plus className="h-3.5 w-3.5" strokeWidth={2.6} />
      </button>
    </div>
  )
}
