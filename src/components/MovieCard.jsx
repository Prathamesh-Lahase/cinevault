import { memo } from 'react'
import { Link } from 'react-router-dom'
import { Star } from 'lucide-react'
import { Poster } from './ui'
import WatchButton from './WatchButton'
import { GENRES } from '../utils'

function MovieCard({ m }) {
  const genres = (m.genre_ids || []).slice(0, 2).map((g) => GENRES[g]).filter(Boolean).join(', ')
  return (
    <Link to={`/title/${m.media}/${m.id}`} className="group block">
      <div className="relative aspect-[2/3] overflow-hidden rounded-xl bg-card ring-1 ring-white/5 transition duration-300 group-hover:-translate-y-1 group-hover:ring-gold/50">
        <Poster path={m.poster} alt={m.title} className="h-full w-full transition duration-500 group-hover:scale-105" />
        <WatchButton m={m} icon className="absolute right-2 top-2 md:opacity-0 md:group-hover:opacity-100" />
        <div className="absolute inset-0 flex flex-col justify-end gap-1 bg-gradient-to-t from-black via-black/60 to-transparent p-3 opacity-0 transition group-hover:opacity-100 max-md:hidden">
          <span className="flex items-center gap-1 text-sm font-semibold text-gold"><Star size={14} fill="currentColor" />{m.rating ? m.rating.toFixed(1) : 'NR'} <span className="font-normal text-mute">/ 10</span></span>
          {genres && <span className="text-xs text-mute">{genres}</span>}
          <span className="btn-gold mt-1 !py-1.5 text-xs">View Details</span>
        </div>
      </div>
      <h3 className="mt-2 truncate text-sm font-medium">{m.title}</h3>
      <p className="flex items-center gap-2 text-xs text-mute">{m.year || 'TBA'}<span className="flex items-center gap-0.5 text-gold"><Star size={11} fill="currentColor" />{m.rating ? m.rating.toFixed(1) : 'NR'}</span></p>
    </Link>
  )
}
export default memo(MovieCard)
