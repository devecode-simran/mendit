import { Badge } from './Badge'

export function OrderStatus({ status }: { status: string }) {
  const tone =
    status === 'Delivered'
      ? 'ok'
      : status.toLowerCase().includes('rider') || status.toLowerCase().includes('out')
        ? 'teal'
        : 'warn'
  return <Badge tone={tone}>{status}</Badge>
}
