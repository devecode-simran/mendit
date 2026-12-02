import { useEffect, useState } from 'react'
import { getHealth } from '../services/api'

export function useApiHealth() {
  const [online, setOnline] = useState(false)

  useEffect(() => {
    getHealth()
      .then((body) => setOnline(body.status === 'ok' || body.status === 'degraded'))
      .catch(() => setOnline(false))
  }, [])

  return online
}
