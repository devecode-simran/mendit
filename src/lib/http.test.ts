import { afterEach, describe, expect, it, vi } from 'vitest'
import { ApiError, OfflineError, shouldUseMock } from './http'

describe('shouldUseMock', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('falls back on 404 when no remote API is configured', () => {
    expect(shouldUseMock(new ApiError('missing', 404))).toBe(true)
  })

  it('falls back on 405 POSTs to the static Vercel host', () => {
    expect(shouldUseMock(new ApiError('Request failed (405)', 405))).toBe(true)
  })

  it('does not swallow 400 checkout errors from a live API', () => {
    vi.stubEnv('VITE_API_URL', 'https://api.example.com')
    expect(shouldUseMock(new ApiError('Empty cart', 400))).toBe(false)
  })

  it('stays offline when the network lab is on', () => {
    expect(shouldUseMock(new OfflineError())).toBe(false)
  })
})
