import { useState, type FormEvent } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import LoadingNote from '../components/LoadingNote'
import { useAuth } from '../lib/AuthContext'

export default function AdminLoginPage() {
  const { user, login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  if (user) return <Navigate to="/admin" replace />

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setSubmitting(true)
    try {
      await login(email.trim(), password)
      navigate('/admin')
    } catch (err) {
      setError((err as Error).message)
      setSubmitting(false)
    }
  }

  const field = 'mt-1 block w-full rounded-md border border-line bg-white px-3 py-2'

  return (
    <div className="max-w-sm">
      <h1 className="font-display font-extrabold text-3xl">Admin log in</h1>
      <p className="mt-2 text-ink/80">For staff who update the status of reports.</p>
      <form onSubmit={onSubmit} className="mt-6 space-y-4">
        <div>
          <label htmlFor="email" className="block text-sm font-semibold">Email</label>
          <input id="email" type="email" required autoComplete="username" className={field}
            value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div>
          <label htmlFor="password" className="block text-sm font-semibold">Password</label>
          <input id="password" type="password" required autoComplete="current-password" className={field}
            value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>
        {error && (
          <p role="alert" className="rounded-md border border-open/30 bg-open/10 p-3 text-open">
            {error}
          </p>
        )}
        {submitting && <LoadingNote label="Logging in..." />}
        <button type="submit" disabled={submitting}
          className="rounded-md bg-ink px-5 py-3 font-semibold text-paper disabled:opacity-50">
          {submitting ? 'Logging in...' : 'Log in'}
        </button>
      </form>
    </div>
  )
}
