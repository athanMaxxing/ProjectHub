import { useState } from 'react'
import { isSupabaseConfigured, supabase } from './supabase'

// Log in only: accounts come from the Supabase project (your DashMaxx account works if you share it).
export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    const { error: err } = await supabase.auth.signInWithPassword({ email, password })
    if (err) setError(err.message)
    setBusy(false)
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <form onSubmit={submit} className="card w-full max-w-sm space-y-4 p-6">
        <h1 className="text-2xl font-bold">🐸 ProjectHub</h1>
        {!isSupabaseConfigured && (
          <p className="rounded-md border border-yellow-700 bg-yellow-950/50 p-3 text-sm text-yellow-300">
            Supabase isn&apos;t configured. Fill in <code>.env.local</code> and restart the dev server.
          </p>
        )}
        <label className="block space-y-1.5">
          <span className="lbl">Email</span>
          <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required />
        </label>
        <label className="block space-y-1.5">
          <span className="lbl">Password</span>
          <input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required />
        </label>
        {error && <p className="text-sm text-rose-400">{error}</p>}
        <button className="btn w-full" disabled={busy}>{busy ? 'Logging in…' : 'Log in'}</button>
      </form>
    </div>
  )
}
