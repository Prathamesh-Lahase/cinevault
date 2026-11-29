import { useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { Loader2, Mail } from 'lucide-react'
import { useApp } from '../context/AppContext'

export default function VerifyEmail() {
  const { user, ready, resendVerification, refreshUser, logout } = useApp()
  const [msg, setMsg] = useState('')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const [wait, setWait] = useState(0)

  useEffect(() => {
    if (wait <= 0) return
    const t = setTimeout(() => setWait(wait - 1), 1000)
    return () => clearTimeout(t)
  }, [wait])
  useEffect(() => {
    const f = () => refreshUser().catch(() => {})
    window.addEventListener('focus', f)
    return () => window.removeEventListener('focus', f)
  }, [refreshUser])

  if (!ready) return null
  if (!user) return <Navigate to="/login" replace />
  if (user.emailVerified) return <Navigate to="/" replace />

  const check = async () => {
    setBusy(true); setErr(''); setMsg('')
    try { await refreshUser(); setMsg('Not verified yet. Click the link in the email first, then try again.') } catch { setErr('Could not check right now. Try again.') } finally { setBusy(false) }
  }
  const resend = async () => {
    setErr(''); setMsg('')
    try { await resendVerification(); setMsg('Verification email sent. Check your inbox and spam folder.'); setWait(60) }
    catch (e) { setErr(e.code === 'auth/too-many-requests' ? 'Too many requests. Please wait a few minutes.' : 'Could not send the email. Try again.') }
  }
  return (
    <div className="mx-auto max-w-md pt-6">
      <div className="glass rounded-3xl p-8 text-center">
        <div className="mx-auto mb-4 w-fit rounded-full bg-gold/10 p-4 text-gold"><Mail size={28} /></div>
        <h1 className="text-2xl font-bold">Verify your email</h1>
        <p className="mt-2 text-sm text-mute">We sent a verification link to <b className="text-white">{user.email}</b>. Open it, then come back here to continue.</p>
        {msg && <p role="status" className="mt-4 text-sm text-gold">{msg}</p>}
        {err && <p role="alert" className="mt-4 text-sm text-red-400">{err}</p>}
        <div className="mt-6 flex flex-col gap-2">
          <button onClick={check} disabled={busy} className="btn-gold">{busy && <Loader2 size={16} className="animate-spin" />}I have verified</button>
          <button onClick={resend} disabled={wait > 0} className="btn-ghost">{wait > 0 ? `Resend email in ${wait}s` : 'Resend email'}</button>
          <button onClick={logout} className="mt-2 text-sm text-mute hover:text-gold">Log out</button>
        </div>
      </div>
    </div>
  )
}
