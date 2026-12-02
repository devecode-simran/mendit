import { describe, expect, it } from 'vitest'
import { localDemoLogin } from './demoAuth'

describe('localDemoLogin', () => {
  it('accepts the recruiter customer login when the API is down', () => {
    const session = localDemoLogin('aditi.sharma@email.com', 'demo1234')
    expect(session?.user.role).toBe('customer')
    expect(session?.access_token.startsWith('demo-session:')).toBe(true)
  })

  it('rejects a wrong password', () => {
    expect(localDemoLogin('aditi.sharma@email.com', 'nope')).toBeNull()
  })
})
