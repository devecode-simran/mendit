import { applyZoneToCatalogue, type Zone } from './zones'
import { getMedicines } from '../services/api'
import { useCartStore } from '../store/cartStore'
import type { Order } from '../types'

export async function reorderOrder(order: Order, zone: Zone) {
  const catalogue = applyZoneToCatalogue(await getMedicines(), zone)
  const byId = new Map(catalogue.map((item) => [item.id, item]))
  let added = 0
  let skipped = 0
  for (const line of order.items) {
    const medicine = byId.get(line.medicine_id)
    if (!medicine || medicine.stock <= 0) {
      skipped += 1
      continue
    }
    const result = await useCartStore.getState().addItem(medicine, line.quantity)
    if (result.ok && result.quantity > 0) added += 1
    else skipped += 1
  }
  return { added, skipped }
}
