import { useState } from 'react'
import { Loader2, Trash2 } from 'lucide-react'
import { useApp } from '../context/AppContext'

export default function DeleteAccount() {
  const { user, deleteAccount } = useApp()
  const [open, setOpen] = useState(false)
  const [text, setText] = useState('')
  const [pw, setPw] = useState('')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const close = () => { if (busy) return; setOpen(false); setText(''); setPw(''); setErr('') }
  const ready = text === 'DELETE' && (!user.hasPassword || pw)
  const confirm = async () => {
    setBusy(true); setErr('')
    try { await deleteAccount(pw) } catch (e) {
      setErr(e.code ? e.code.replace('auth/', '').replace(/-/g, ' ') : e.message || 'Could not delete the account.')
      setBusy(false)
    }
  }
  return (
    <>
      <button onClick={() => setOpen(true)} className="btn w-full bg-red-500/10 text-red-300 hover:bg-red-500/20 sm:w-auto"><Trash2 size={16} />Delete account</button>
      {open && (
        <div role="dialog" aria-modal="true" aria-labelledby="del-title" className="fixed inset-0 z-[90] flex items-center justify-center bg-black/70 p-4" onClick={close}>
          <div className="glass w-full max-w-md rounded-2xl bg-bg p-6" onClick={(e) => e.stopPropagation()}>
            <h3 id="del-title" className="text-lg font-bold">Delete your account?</h3>
            <p className="mt-2 text-sm text-mute">All your saved titles, ratings and collections will be erased for good.</p>
            {user.hasPassword && <input type="password" value={pw} onChange={(e) => setPw(e.target.value)} placeholder="Confirm your password" aria-label="Password" autoComplete="current-password" className="input mt-4" />}
            {!user.hasPassword && !user.demo && <p className="mt-4 text-xs text-mute">You will be asked to confirm with Google.</p>}
            <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Type DELETE to confirm" aria-label="Type DELETE to confirm" className="input mt-3" />
            {err && <p role="alert" className="mt-3 text-sm capitalize text-red-400">{err}</p>}
            <div className="mt-5 flex gap-2">
              <button onClick={close} disabled={busy} className="btn-ghost flex-1">Cancel</button>
              <button onClick={confirm} disabled={!ready || busy} className="btn flex-1 bg-red-500 text-white hover:bg-red-400">{busy && <Loader2 size={16} className="animate-spin" />}Delete forever</button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
