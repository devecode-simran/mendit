import { Link } from 'react-router-dom'

export function NotFound() {
  return (
    <div className="py-20 text-center">
      <p className="text-sm font-bold text-muted">404</p>
      <h1 className="mt-2 text-2xl font-black text-navy">Page not found</h1>
      <p className="mt-2 text-sm text-muted">That link is not part of this demo.</p>
      <Link to="/" className="mt-5 inline-block font-bold text-teal">
        Back home
      </Link>
    </div>
  )
}
