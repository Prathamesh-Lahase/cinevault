import { useState } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { CheckCircle2, Clapperboard, Loader2 } from 'lucide-react'
import { useApp } from '../context/AppContext'

const errText = (e) => (e.code ? e.code.replace('auth/', '').replace(/-/g, ' ') : e.message) || 'Something went wrong.'

export default function Auth({ mode }) {
  const { user, signIn, signUp, google, resetPassword, isDemo } = useApp()
  const loc = useLocation()
  const [f, setF] = useState({ name: '', email: '', pw: '' })
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const [forgot, setForgot] = useState(false)
  const [sent, setSent] = useState(false)
  const signup = mode === 'signup'
  const dest = loc.state?.from || '/'
  if (user) return <Navigate to={user.emailVerified ? dest : '/verify-email'} replace />
  const run = async (fn) => {
    setErr(''); setBusy(true)
    try { await fn() } catch (e) { setErr(errText(e)) } finally { setBusy(false) }
  }
  const submit = (e) => { e.preventDefault(); run(() => (signup ? signUp(f.name.trim(), f.email.trim(), f.pw) : signIn(f.email.trim(), f.pw))) }
  const sendReset = async (e) => {
    e.preventDefault(); setErr(''); setBusy(true)
    try { await resetPassword(f.email.trim()); setSent(true) } catch (e2) { setErr(errText(e2)) } finally { setBusy(false) }
  }
  const backToLogin = () => { setForgot(false); setSent(false); setErr('') }
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  return (
    <div className="mx-auto max-w-md pt-6">
      <div className="glass rounded-3xl p-8">
        <Clapperboard className="text-gold" size={32} />
        <h1 className="mt-4 text-2xl font-bold">{forgot ? 'Reset your password' : signup ? 'Create your vault' : 'Welcome back'}</h1>
        <p className="mt-1 text-sm text-mute">{forgot ? 'Enter your email and we will send you a reset link.' : loc.state?.msg || 'Your Cinema. Your Collection. Your Universe.'}</p>
        {isDemo && <p className="mt-4 rounded-lg bg-gold/10 p-3 text-xs text-gold">Demo mode: Firebase is not configured. Your account lives only in this browser and no password is checked.</p>}
        {forgot ? (
          sent ? (
            <div className="mt-6 flex gap-3 rounded-lg bg-green-500/10 p-4 text-sm text-green-300">
              <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
              <p>If an account exists for <b>{f.email.trim()}</b>, a reset link is on its way. Check your inbox and spam folder.</p>
            </div>
          ) : (
            <form onSubmit={sendReset} className="mt-6 space-y-3">
              <input required type="email" value={f.email} onChange={set('email')} placeholder="Email" aria-label="Email" className="input" autoComplete="email" />
              {err && <p role="alert" className="text-sm capitalize text-red-400">{err}</p>}
              <button disabled={busy} className="btn-gold w-full">{busy && <Loader2 size={16} className="animate-spin" />}Send reset link</button>
            </form>
          )
        ) : (
          <>
            <form onSubmit={submit} className="mt-6 space-y-3">
              {signup && <input required value={f.name} onChange={set('name')} placeholder="Name" aria-label="Name" className="input" />}
              <input required type="email" value={f.email} onChange={set('email')} placeholder="Email" aria-label="Email" className="input" autoComplete="email" />
              <input required minLength={6} type="password" value={f.pw} onChange={set('pw')} placeholder="Password (6+ characters)" aria-label="Password" className="input" autoComplete={signup ? 'new-password' : 'current-password'} />
              {!signup && <div className="text-right"><button type="button" onClick={() => { setForgot(true); setErr('') }} className="text-xs text-mute transition hover:text-gold">Forgot password?</button></div>}
              {err && <p role="alert" className="text-sm capitalize text-red-400">{err}</p>}
              <button disabled={busy} className="btn-gold w-full">{busy && <Loader2 size={16} className="animate-spin" />}{signup ? 'Sign up' : 'Log in'}</button>
            </form>
            <button disabled={busy} onClick={() => run(google)} className="btn-ghost mt-3 w-full">Continue with Google</button>
          </>
        )}
        {forgot
          ? <p className="mt-6 text-center text-sm"><button onClick={backToLogin} className="font-semibold text-gold hover:underline">Back to log in</button></p>
          : <p className="mt-6 text-center text-sm text-mute">{signup ? 'Already a member?' : 'New to CineVault?'} <Link to={signup ? '/login' : '/signup'} state={loc.state} className="font-semibold text-gold hover:underline">{signup ? 'Log in' : 'Sign up'}</Link></p>}
      </div>
    </div>
  )
}
