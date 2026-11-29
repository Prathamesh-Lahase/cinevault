import { useEffect, useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import { Cake, MapPin } from 'lucide-react'
import { tmdb } from '../services/tmdb'
import { useFetch } from '../hooks/useFetch'
import MovieCard from '../components/MovieCard'
import { ErrorBox, Grid, Poster } from '../components/ui'
import { norm } from '../utils'

const SKIP = [10767, 10763, 10764] // talk, news and reality appearances
const fmt = (d) => new Date(d).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
const ageOf = (b, end) => {
  const e = end ? new Date(end) : new Date(), s = new Date(b)
  let a = e.getFullYear() - s.getFullYear()
  if (e < new Date(e.getFullYear(), s.getMonth(), s.getDate())) a--
  return a
}

export default function Person() {
  const { id } = useParams()
  const { data: d, loading, error } = useFetch(() => tmdb.person(id), [id])
  const [tab, setTab] = useState('all')
  const [shown, setShown] = useState(24)
  const [full, setFull] = useState(false)
  useEffect(() => { setTab('all'); setShown(24); setFull(false) }, [id])

  const credits = useMemo(() => {
    if (!d) return []
    const cc = d.combined_credits || {}
    let base = d.known_for_department === 'Directing' ? (cc.crew || []).filter((c) => c.job === 'Director') : (cc.cast || [])
    if (!base.length) base = [...(cc.cast || []), ...(cc.crew || [])]
    const map = new Map()
    base.filter((c) => (c.media_type === 'movie' || c.media_type === 'tv') && !(c.genre_ids || []).some((g) => SKIP.includes(g)))
      .forEach((c) => map.set(`${c.media_type}-${c.id}`, c))
    return [...map.values()]
  }, [d])

  if (error) return <div className="pt-4"><ErrorBox error={error} /></div>
  if (loading || !d) return <div className="shimmer h-[60vh] rounded-3xl" />

  const known = [...credits].sort((a, b) => (b.popularity || 0) - (a.popularity || 0)).slice(0, 12)
  const date = (c) => c.release_date || c.first_air_date || ''
  const list = credits.filter((c) => tab === 'all' || c.media_type === tab).sort((a, b) => (date(b) || '0').localeCompare(date(a) || '0'))
  const bio = d.biography || ''
  const long = bio.length > 450

  return (
    <div>
      <section className="flex flex-col gap-8 md:flex-row">
        <Poster path={d.profile_path} alt={d.name} size="w500" className="mx-auto aspect-[2/3] w-52 shrink-0 rounded-2xl ring-1 ring-white/10 md:mx-0 md:w-64 md:self-start" />
        <div className="min-w-0">
          <h1 className="break-words text-3xl font-extrabold tracking-tight sm:text-5xl">{d.name}</h1>
          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-mute">
            {d.known_for_department && <span className="rounded-full border border-white/15 px-3 py-0.5 text-xs text-zinc-300">{d.known_for_department}</span>}
            {d.birthday && <span className="flex items-center gap-1"><Cake size={14} />{fmt(d.birthday)}{d.deathday ? ` – ${fmt(d.deathday)}` : ''} (age {ageOf(d.birthday, d.deathday)}{d.deathday ? ' at death' : ''})</span>}
            {d.place_of_birth && <span className="flex items-center gap-1"><MapPin size={14} />{d.place_of_birth}</span>}
          </div>
          <h2 className="mt-6 text-lg font-semibold">Biography</h2>
          <p className={`mt-1 max-w-3xl whitespace-pre-line text-zinc-300 ${long && !full ? 'line-clamp-5' : ''}`}>{bio || 'No biography available.'}</p>
          {long && <button onClick={() => setFull(!full)} className="mt-2 text-sm text-gold hover:underline">{full ? 'Show less' : 'Read more'}</button>}
        </div>
      </section>

      {known.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-4 text-xl font-semibold">Known For</h2>
          <div className="no-scrollbar -mx-4 flex gap-4 overflow-x-auto px-4 pb-4 pt-2">
            {known.map((c) => <div key={`${c.media_type}-${c.id}`} className="w-36 shrink-0 sm:w-44"><MovieCard m={norm(c, c.media_type)} /></div>)}
          </div>
        </section>
      )}

      <section className="mt-10">
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <h2 className="text-xl font-semibold">Filmography</h2>
          <div className="flex overflow-hidden rounded-lg border border-white/10">
            {[['all', 'All'], ['movie', 'Movies'], ['tv', 'TV Shows']].map(([v, l]) => <button key={v} onClick={() => { setTab(v); setShown(24) }} className={`px-3 py-1.5 text-xs font-medium ${tab === v ? 'bg-gold text-black' : 'bg-surface text-mute hover:text-white'}`}>{l}</button>)}
          </div>
          <span className="text-xs text-mute">{list.length} titles</span>
        </div>
        {list.length ? <Grid>{list.slice(0, shown).map((c) => <MovieCard key={`${c.media_type}-${c.id}`} m={norm(c, c.media_type)} />)}</Grid> : <p className="text-sm text-mute">No titles found.</p>}
        {shown < list.length && <div className="mt-8 text-center"><button onClick={() => setShown(shown + 24)} className="btn-ghost">Show more</button></div>}
      </section>
    </div>
  )
}
