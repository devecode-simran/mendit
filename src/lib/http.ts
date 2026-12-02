import { REQUEST_TIMEOUT_MS } from './constants'
import { authHeader } from '../store/auth'
import { NETWORK_DELAYS, useNetworkStore } from '../store/network'

export class ApiError extends Error {
  readonly status: number

  constructor(message: string, status: number) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

export class OfflineError extends Error {
  constructor(message = 'You are offline') {
    super(message)
    this.name = 'OfflineError'
  }
}

export function hasRemoteApi(): boolean {
  return Boolean(import.meta.env.VITE_API_URL)
}

export function shouldUseMock(error: unknown): boolean {
  if (error instanceof OfflineError) return false
  if (error instanceof ApiError) {
    if (error.status >= 500 || error.status === 408) return true
    // On Vercel with no API host, /api/* is a 404. Keep the demo usable.
    if (!hasRemoteApi() && (error.status === 404 || error.status === 405)) return true
    return false
  }
  return true
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, ms))
}

export async function http<T>(path: string, init?: RequestInit): Promise<T> {
  const { profile, simulatedOffline } = useNetworkStore.getState()
  if (simulatedOffline || (typeof navigator !== 'undefined' && navigator.onLine === false)) {
    throw new OfflineError()
  }
  const delayMs = NETWORK_DELAYS[profile]
  if (delayMs > 0) await sleep(delayMs)

  const base = import.meta.env.VITE_API_URL ?? ''
  const controller = new AbortController()
  const timer = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)

  try {
    const res = await fetch(`${base}${path}`, {
      ...init,
      signal: init?.signal ?? controller.signal,
      headers: {
        'Content-Type': 'application/json',
        ...authHeader(),
        ...(init?.headers ?? {}),
      },
    })

    if (!res.ok) {
      let detail = `Request failed (${res.status})`
      try {
        const body = (await res.json()) as { detail?: string }
        if (typeof body.detail === 'string') detail = body.detail
      } catch {
        /* response was not JSON */
      }
      throw new ApiError(detail, res.status)
    }

    return (await res.json()) as T
  } catch (error) {
    if (error instanceof ApiError || error instanceof OfflineError) throw error
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw new ApiError('Request timed out', 408)
    }
    throw error
  } finally {
    window.clearTimeout(timer)
  }
}
