import { useEffect, useState } from 'react'
import { useUser } from '../context/UserContext'
import { OfflineError } from '../lib/http'
import { applyZoneToCatalogue } from '../lib/zones'
import { getMedicines } from '../services/api'
import { useNetworkStore } from '../store/network'
import type { Medicine, MedicineFilters } from '../types'

export function useMedicines(filters: MedicineFilters = {}) {
  const { zone } = useUser()
  const retryTick = useNetworkStore((s) => s.retryTick)
  const [data, setData] = useState<Medicine[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    setLoading(true)
    getMedicines(filters)
      .then((items) => {
        if (!active) return
        setData(applyZoneToCatalogue(items, zone))
        setError(null)
      })
      .catch((err: unknown) => {
        if (!active) return
        setError(err instanceof OfflineError ? 'You are offline' : err instanceof Error ? err.message : 'Could not load medicines')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [
    filters.q,
    filters.category,
    filters.prescription,
    filters.min_price,
    filters.max_price,
    filters.max_delivery,
    filters.sort,
    zone.id,
    retryTick,
  ])

  return {
    data,
    loading,
    error,
    refreshing: loading && data.length > 0,
    retry: () => useNetworkStore.getState().retry(),
  }
}
