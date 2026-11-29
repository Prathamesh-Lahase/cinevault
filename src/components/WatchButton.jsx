import { memo } from 'react'
import { useNavigate } from 'react-router-dom'
import { Bookmark, Check, Plus } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { useToast } from '../context/ToastContext'

function WatchButton({ m, icon = false, className = '' }) {
  const { user, has, add, remove } = useApp()
  const nav = useNavigate()
  const toast = useToast()
  const saved = user && has(m)
  const click = (e) => {
    e.preventDefault(); e.stopPropagation()
    if (!user) return nav('/login', { state: { msg: 'Log in to build your watchlist.' } })
    if (!user.emailVerified) return nav('/verify-email')
    if (saved) { remove(m); toast('Removed from watchlist') } else { add(m); toast('Added to watchlist') }
  }
  const label = saved ? 'In Watchlist' : 'Add to Watchlist'
  if (icon) return <button onClick={click} aria-label={label} title={label} className={`rounded-full p-2 transition ${saved ? 'bg-gold text-black' : 'bg-black/60 text-white hover:bg-gold hover:text-black'} ${className}`}>{saved ? <Check size={16} /> : <Plus size={16} />}</button>
  return <button onClick={click} className={`${saved ? 'btn bg-gold/20 text-gold hover:bg-gold/30' : 'btn-gold'} ${className}`}>{saved ? <Check size={16} /> : <Bookmark size={16} />}{label}</button>
}
export default memo(WatchButton)
