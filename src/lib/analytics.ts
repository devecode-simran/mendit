export type AnalyticsEvent = {
  name: string
  at: number
  props?: Record<string, string | number | boolean>
}

export type PmMetrics = {
  adds: number
  checkouts: number
  purchases: number
  cartConversion: number
  checkoutConversion: number
  rxOpens: number
  rxCompleted: number
  rxAbandon: number
  rxDropoff: number
  aov: number
  gmv: number
  fdNudges: number
  fdUnlocks: number
  fdUplift: number
  fdShare: number
}

export function countEvents(events: AnalyticsEvent[], name: string): number {
  return events.filter((event) => event.name === name).length
}

export function computePmMetrics(events: AnalyticsEvent[]): PmMetrics {
  const adds = countEvents(events, 'add_to_cart')
  const checkouts = countEvents(events, 'begin_checkout')
  const purchases = events.filter((event) => event.name === 'purchase')
  const gmv = purchases.reduce((sum, event) => sum + Number(event.props?.total ?? 0), 0)
  const rxOpens = countEvents(events, 'rx_modal_open')
  const rxCompleted = countEvents(events, 'rx_completed')
  const rxAbandon = countEvents(events, 'rx_abandon')
  const unlocks = events.filter((event) => event.name === 'fd_unlock')
  const fdOrders = purchases.filter((event) => Boolean(event.props?.freeDelivery)).length

  return {
    adds,
    checkouts,
    purchases: purchases.length,
    cartConversion: adds === 0 ? 0 : purchases.length / adds,
    checkoutConversion: checkouts === 0 ? 0 : purchases.length / checkouts,
    rxOpens,
    rxCompleted,
    rxAbandon,
    rxDropoff: rxOpens === 0 ? 0 : 1 - rxCompleted / rxOpens,
    aov: purchases.length === 0 ? 0 : gmv / purchases.length,
    gmv,
    fdNudges: countEvents(events, 'fd_nudge'),
    fdUnlocks: unlocks.length,
    fdUplift: unlocks.reduce((sum, event) => sum + Number(event.props?.extra ?? 0), 0),
    fdShare: purchases.length === 0 ? 0 : fdOrders / purchases.length,
  }
}

export function formatPct(value: number): string {
  return `${Math.round(value * 1000) / 10}%`
}
