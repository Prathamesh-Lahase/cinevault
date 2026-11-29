import { useEffect, useState } from 'react'
import { Gem } from 'lucide-react'
import { tmdb } from '../services/tmdb'
import { useFetch } from '../hooks/useFetch'
import MovieCard from '../components/MovieCard'
import { Empty, ErrorBox, Grid, SkeletonCard } from '../components/ui'
import { norm } from '../utils'

export default function Gems() {
  const [type, setType] = useState('movie')
  const [genre, setGenre] = useState('')
  const [items, setItems] = useState([])
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const genres = useFetch(() => tmdb.genres(type), [type])
  useEffect(() => {
    let ok = true
    setLoading(true); setError(null)
    tmdb.gems(type, { page, ...(genre && { with_genres: genre }) })
      .then((r) => { if (!ok) return; setItems((p) => (page === 1 ? r.results : [...p, ...r.results])); setTotal(r.total_pages) })
      .catch((e) => ok && setError(e)).finally(() => ok && setLoading(false))
    return () => { ok = false }
  }, [type, genre, page])
  return (
    <div>
      <h1 className="text-3xl font-bold tracking-tight">Hidden Gems</h1>
      <p className="mt-1 text-sm text-mute">Highly rated titles that far fewer people have seen.</p>
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <div className="flex overflow-hidden rounded-lg border border-white/10">
          {[['movie', 'Movies'], ['tv', 'TV Shows']].map(([v, l]) => <button key={v} onClick={() => { setType(v); setGenre(''); setPage(1) }} className={`px-4 py-2 text-sm font-medium ${type === v ? 'bg-gold text-black' : 'bg-surface text-mute hover:text-white'}`}>{l}</button>)}
        </div>
        <select aria-label="Genre" value={genre} onChange={(e) => { setGenre(e.target.value); setPage(1) }} className="input !w-auto"><option value="">All genres</option>{genres.data?.genres?.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}</select>
      </div>
      <div className="mt-8">
        {error ? <ErrorBox error={error} /> : !loading && !items.length ? <Empty icon={Gem} title="No gems here yet" text="Try another genre." /> : (
          <Grid>{items.map((m) => <MovieCard key={`${type}-${m.id}`} m={norm(m, type)} />)}{loading && Array.from({ length: 12 }, (_, i) => <SkeletonCard key={i} />)}</Grid>
        )}
        {!loading && !error && page < Math.min(total, 500) && <div className="mt-10 text-center"><button onClick={() => setPage(page + 1)} className="btn-ghost">Load more</button></div>}
      </div>
    </div>
  )
}
