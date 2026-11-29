import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Loader2, LogOut } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { useToast } from '../context/ToastContext'

export default function LogoutButton() {
  const { logout } = useApp()
  const nav = useNavigate()
  const toast = useToast()
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)

  const confirm = async () => {
    setBusy(true)
    nav('/', { replace: true })
    try { await logout(); toast('Logged out') } finally { setBusy(false); setOpen(false) }
  }

  return (
    <>
      <button onClick={() => setOpen(true)} className="btn-ghost w-full sm:w-auto"><LogOut size={16} />Log out</button>
      {open && (
        <div role="dialog" aria-modal="true" aria-labelledby="logout-title" className="fixed inset-0 z-[90] flex items-center justify-center bg-black/70 p-4" onClick={() => !busy && setOpen(false)}>
          <div className="glass w-full max-w-sm rounded-2xl bg-bg p-6" onClick={(e) => e.stopPropagation()}>
            <h3 id="logout-title" className="text-lg font-bold">Log out?</h3>
            <p className="mt-2 text-sm text-mute">Are you sure you want to log out of your account?</p>
            <div className="mt-5 flex gap-2">
              <button autoFocus onClick={() => setOpen(false)} disabled={busy} className="btn-ghost flex-1">Cancel</button>
              <button onClick={confirm} disabled={busy} className="btn-gold flex-1">{busy && <Loader2 size={16} className="animate-spin" />}Yes, log out</button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
