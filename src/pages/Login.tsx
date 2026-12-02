import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Button } from '../components/Button'
import { useToast } from '../context/ToastContext'
import { useApiHealth } from '../hooks/useApiHealth'
import { login, registerAccount } from '../services/api'
import { useAuth } from '../store/auth'

export function LoginPage() {
  const { setSession } = useAuth()
  const { push } = useToast()
  const navigate = useNavigate()
  const location = useLocation()
  const next = new URLSearchParams(location.search).get('next') || '/profile'
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('aditi.sharma@email.com')
  const [password, setPassword] = useState('demo1234')
  const [busy, setBusy] = useState(false)
  const apiOnline = useApiHealth()

  async function submit() {
    setBusy(true)
    try {
      const result =
        mode === 'login'
          ? await login(email, password)
          : await registerAccount({ name, email, password })
      setSession(result.access_token, result.user)
      push(`Signed in as ${result.user.name}`)
      navigate(next)
    } catch (err) {
      push(err instanceof Error ? err.message : 'Could not sign in — is the API running?', 'error')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="pb-8 pt-4">
      <p className="text-[11px] font-black uppercase tracking-widest text-teal">Account</p>
      <h1 className="text-2xl font-black text-navy">{mode === 'login' ? 'Sign in' : 'Create account'}</h1>
      <p className="mt-1 text-sm text-muted">
        {apiOnline
          ? 'Orders and Rx persist against your user in Postgres/SQLite.'
          : 'API is offline (Vercel hosts the UI only). Demo logins still open a local session.'}
      </p>
      <form
        className="mt-4 space-y-3 rounded-[24px] bg-white p-4 shadow-sm"
        onSubmit={(event) => {
          event.preventDefault()
          void submit()
        }}
      >
        {mode === 'register' && (
          <label className="block text-sm font-bold text-navy">
            Name
            <input className="mt-1 h-11 w-full rounded-xl bg-fog px-3 font-semibold" value={name} onChange={(e) => setName(e.target.value)} required />
          </label>
        )}
        <label className="block text-sm font-bold text-navy">
          Email
          <input className="mt-1 h-11 w-full rounded-xl bg-fog px-3 font-semibold" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </label>
        <label className="block text-sm font-bold text-navy">
          Password
          <input className="mt-1 h-11 w-full rounded-xl bg-fog px-3 font-semibold" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </label>
        <Button className="w-full" size="lg" disabled={busy}>
          {busy ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'}
        </Button>
      </form>
      <button type="button" className="mt-3 w-full text-sm font-bold text-teal" onClick={() => setMode(mode === 'login' ? 'register' : 'login')}>
        {mode === 'login' ? 'Need an account? Register' : 'Have an account? Sign in'}
      </button>
      <div className="mt-4 rounded-[24px] bg-mint p-4 text-xs text-navy">
        <p className="font-black">Recruiter demo logins</p>
        <p className="mt-1">Customer · aditi.sharma@email.com · demo1234</p>
        <p>Ops admin · ops@medidash.demo · demo1234</p>
      </div>
    </div>
  )
}
