import { useState } from 'react'
import { Copy, Share2 } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { useToast } from '../context/ToastContext'

export default function ShareWatchlist() {
  const { user, sharing, toggleSharing, isDemo } = useApp()
  const toast = useToast()
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const link = `${window.location.origin}/u/${user.uid}`
  const canShare = typeof navigator !== 'undefined' && !!navigator.share

  const flip = async () => {
    setBusy(true); setErr('')
    try { await toggleSharing(!sharing); toast(sharing ? 'Public link turned off' : 'Public link is on') }
    catch (e) { setErr(e.message || 'Could not update sharing. Try again.') }
    finally { setBusy(false) }
  }
  const copy = async () => {
    try { await navigator.clipboard.writeText(link); toast('Link copied') } catch { toast('Could not copy. Select the link and copy it manually.', 'error') }
  }
  const share = () => navigator.share({ title: `${user.name}'s CineVault watchlist`, url: link }).catch(() => {})

  return (
    <>
      <button onClick={() => setOpen(true)} className="btn-ghost"><Share2 size={16} />Share</button>
      {open && (
        <div role="dialog" aria-modal="true" aria-labelledby="share-title" className="fixed inset-0 z-[90] flex items-center justify-center bg-black/70 p-4" onClick={() => !busy && setOpen(false)}>
          <div className="glass w-full max-w-md rounded-2xl bg-bg p-6" onClick={(e) => e.stopPropagation()}>
            <h3 id="share-title" className="text-lg font-bold">Share your watchlist</h3>
            <p className="mt-2 text-sm text-mute">Anyone with the link can see your saved titles, ratings, collections and your name. Your email is never shown.</p>
            {isDemo && <p className="mt-3 rounded-lg bg-gold/10 p-3 text-xs text-gold">Sharing needs Firebase. It is not available in demo mode.</p>}
            <div className="mt-5 flex items-center justify-between">
              <span className="text-sm font-medium">Public link</span>
              <button role="switch" aria-checked={sharing} aria-label="Public link" onClick={flip} disabled={busy || isDemo} className={`relative h-6 w-11 rounded-full transition disabled:opacity-50 ${sharing ? 'bg-gold' : 'bg-white/20'}`}>
                <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-all ${sharing ? 'left-[22px]' : 'left-0.5'}`} />
              </button>
            </div>
            {sharing && (
              <div className="mt-4">
                <input readOnly value={link} aria-label="Public link" onFocus={(e) => e.target.select()} className="input" />
                <div className="mt-3 flex gap-2">
                  <button onClick={copy} className="btn-gold flex-1"><Copy size={16} />Copy link</button>
                  {canShare && <button onClick={share} className="btn-ghost flex-1"><Share2 size={16} />Share</button>}
                </div>
              </div>
            )}
            {err && <p role="alert" className="mt-3 text-sm text-red-400">{err}</p>}
            <button onClick={() => setOpen(false)} disabled={busy} className="btn-ghost mt-5 w-full">Close</button>
          </div>
        </div>
      )}
    </>
  )
}
