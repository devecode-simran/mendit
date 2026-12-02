import { useState, type MouseEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { useToast } from '../context/ToastContext'
import { useUser } from '../context/UserContext'
import { reorderOrder } from '../lib/reorder'
import type { Order } from '../types'
import { Button } from './Button'

export function ReorderButton({
  order,
  size = 'sm',
}: {
  order: Order
  size?: 'sm' | 'md' | 'lg'
}) {
  const { zone } = useUser()
  const { push } = useToast()
  const navigate = useNavigate()
  const [busy, setBusy] = useState(false)

  async function run(event: MouseEvent) {
    event.preventDefault()
    event.stopPropagation()
    setBusy(true)
    try {
      const { added, skipped } = await reorderOrder(order, zone)
      if (!added) {
        push('Those SKUs are out of stock in this dark store', 'error')
        return
      }
      push(skipped ? `Reordered ${added} · ${skipped} skipped (OOS)` : '1-tap reorder — cart updated')
      navigate('/cart')
    } catch (err) {
      push(err instanceof Error ? err.message : 'Could not reorder', 'error')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Button size={size} variant="outline" disabled={busy} onClick={(event) => void run(event)}>
      {busy ? 'Adding…' : '1-Tap Reorder'}
    </Button>
  )
}
