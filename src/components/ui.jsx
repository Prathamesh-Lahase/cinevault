import { useState } from 'react'
import { Clapperboard, Info } from 'lucide-react'
import { Link } from 'react-router-dom'
import { img } from '../utils'

export function Poster({ path, alt, size = 'w500', className = '' }) {
  const [bad, setBad] = useState(false)
  const src = img(path, size)
  if (!src || bad) return <div className={`flex items-center justify-center bg-card text-mute ${className}`} role="img" aria-label={alt}><Clapperboard size={32} /></div>
  return <img src={src} alt={alt} loading="lazy" decoding="async" onError={() => setBad(true)} className={`object-cover ${className}`} />
}

export const SkeletonCard = () => (
  <div className="w-full"><div className="shimmer aspect-[2/3] rounded-xl" /><div className="shimmer mt-2 h-4 w-3/4 rounded" /><div className="shimmer mt-1.5 h-3 w-1/3 rounded" /></div>
)

export function Empty({ icon: Icon = Clapperboard, title, text, to, cta }) {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center rounded-2xl border border-dashed border-white/15 px-6 py-14 text-center">
      <div className="mb-4 rounded-full bg-gold/10 p-4 text-gold"><Icon size={28} /></div>
      <h3 className="text-lg font-semibold">{title}</h3>
      <p className="mt-1 text-sm text-mute">{text}</p>
      {to && <Link to={to} className="btn-gold mt-5">{cta}</Link>}
    </div>
  )
}

export function ErrorBox({ error }) {
  const missing = error?.message === 'MISSING_KEY'
  return (
    <div className="flex items-start gap-3 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm">
      <Info className="mt-0.5 shrink-0 text-red-400" size={18} />
      <div>
        <p className="font-semibold">{missing ? 'TMDB API key missing' : 'Could not load data'}</p>
        <p className="text-mute">{missing ? 'Set TMDB_API_KEY in your .env (local) or Vercel environment variables, then restart or redeploy.' : error?.message || 'Check your connection and try again.'}</p>
      </div>
    </div>
  )
}

export const Grid = ({ children }) => <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">{children}</div>
