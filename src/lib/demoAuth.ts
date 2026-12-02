import type { AuthUser } from '../types'

export const DEMO_SESSION_PREFIX = 'demo-session:'

export const DEMO_ACCOUNTS: { password: string; user: AuthUser }[] = [
  {
    password: 'demo1234',
    user: {
      id: 'user-aditi',
      name: 'Aditi Sharma',
      email: 'aditi.sharma@email.com',
      phone: '+91 98450 22110',
      role: 'customer',
    },
  },
  {
    password: 'demo1234',
    user: {
      id: 'user-admin',
      name: 'MediDash Ops',
      email: 'ops@medidash.demo',
      phone: '+91 90000 10420',
      role: 'admin',
    },
  },
]

export function isDemoSession(token: string | null | undefined): boolean {
  return Boolean(token?.startsWith(DEMO_SESSION_PREFIX))
}

export function localDemoLogin(email: string, password: string): { access_token: string; user: AuthUser } | null {
  const found = DEMO_ACCOUNTS.find((account) => account.user.email.toLowerCase() === email.trim().toLowerCase())
  if (!found || found.password !== password) return null
  return { access_token: `${DEMO_SESSION_PREFIX}${found.user.id}`, user: found.user }
}

export function localDemoRegister(payload: {
  name: string
  email: string
  password: string
  phone?: string
}): { access_token: string; user: AuthUser } {
  const existing = localDemoLogin(payload.email, payload.password)
  if (existing) return existing
  const user: AuthUser = {
    id: `user-local-${Date.now()}`,
    name: payload.name.trim() || 'Guest',
    email: payload.email.trim().toLowerCase(),
    phone: payload.phone ?? '',
    role: 'customer',
  }
  return { access_token: `${DEMO_SESSION_PREFIX}${user.id}`, user }
}

export function apiUnavailableMessage(): string {
  return 'The API is not hosted on Vercel — demo logins still work on this page, or run the FastAPI server locally.'
}
