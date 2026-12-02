import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Search } from 'lucide-react'
import { tmdb } from '../services/tmdb'
import { useFetch } from '../hooks/useFetch'
import MovieCard from '../components/MovieCard'
import { Empty, ErrorBox, Grid, SkeletonCard } from '../components/ui'
import { norm } from '../utils'

const YEARS = Array.from({ length: new Date().getFullYear() + 1 - 1950 }, (_, i) => new Date().getFullYear() + 1 - i)

export default function Explore() {
  const [sp, setSp] = useSearchParams()
  const q = sp.get('q') || ''
  const [qin, setQin] = useState(q)
  const [type, setType] = useState('movie')
  const [genre, setGenre] = useState('')
  const [year, setYear] = useState('')
  const [sort, setSort] = useState('popularity.desc')
  const [items, setItems] = useState([])
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const genres = useFetch(() => tmdb.genres(type), [type])

  useEffect(() => { setQin(q); setPage(1) }, [q])
  useEffect(() => {
    let ok = true
    setLoading(true); setError(null)
    const yk = type === 'movie' ? 'primary_release_year' : 'first_air_date_year'
    const req = q
      ? tmdb.search(type, { query: q, page, ...(year && { [type === 'movie' ? 'year' : 'first_air_date_year']: year }) })
      : tmdb.discover(type, { page, sort_by: sort, ...(genre && { with_genres: genre }), ...(year && { [yk]: year }), ...(sort.startsWith('vote') && { 'vote_count.gte': 300 }) })
    req.then((r) => { if (!ok) return; setItems((p) => (page === 1 ? r.results : [...p, ...r.results])); setTotal(r.total_pages) })
      .catch((e) => ok && setError(e)).finally(() => ok && setLoading(false))
    return () => { ok = false }
  }, [q, type, genre, year, sort, page])

  const change = (set) => (e) => { set(e.target.value); setPage(1) }
  const shown = items.filter((m) => !(q && genre) || (m.genre_ids || []).includes(Number(genre)))
  const sel = 'input !w-auto'
  return (
    <div>
      <h1 className="text-3xl font-bold tracking-tight">Explore</h1>
      <form onSubmit={(e) => { e.preventDefault(); setPage(1); setSp(qin.trim() ? { q: qin.trim() } : {}) }} className="relative mt-5">
        <Search size={18} className="absolute left-3 top-3 text-mute" />
        <input value={qin} onChange={(e) => setQin(e.target.value)} placeholder={`Search ${type === 'movie' ? 'movies' : 'TV shows'} by title`} aria-label="Search" className="input !py-3 !pl-10" />
      </form>
      <p className="mt-2 text-xs text-mute">Can’t remember the title? <Link to="/ai" className="text-gold hover:underline">Describe it with AI</Link></p>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <div className="flex overflow-hidden rounded-lg border border-white/10">
          {[['movie', 'Movies'], ['tv', 'TV Shows']].map(([v, l]) => <button key={v} onClick={() => { setType(v); setGenre(''); setPage(1) }} className={`px-4 py-2 text-sm font-medium ${type === v ? 'bg-gold text-black' : 'bg-surface text-mute hover:text-white'}`}>{l}</button>)}
        </div>
        <select aria-label="Genre" value={genre} onChange={change(setGenre)} className={sel}><option value="">All genres</option>{genres.data?.genres?.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}</select>
        <select aria-label="Release year" value={year} onChange={change(setYear)} className={sel}><option value="">Any year</option>{YEARS.map((y) => <option key={y} value={y}>{y}</option>)}</select>
        <select aria-label="Sort" value={sort} disabled={!!q} onChange={change(setSort)} className={sel}><option value="popularity.desc">Most popular</option><option value="vote_average.desc">Highest rated</option></select>
        {q && <button onClick={() => { setSp({}); setPage(1) }} className="btn-ghost !py-2">Clear search “{q}”</button>}
      </div>
      <div className="mt-8">
        {error ? <ErrorBox error={error} /> : !loading && !shown.length ? <Empty icon={Search} title="Nothing found" text="Try another title, genre or year." /> : (
          <Grid>{shown.map((m) => <MovieCard key={`${type}-${m.id}`} m={norm(m, type)} />)}{loading && Array.from({ length: 12 }, (_, i) => <SkeletonCard key={i} />)}</Grid>
        )}
        {!loading && !error && page < Math.min(total, 500) && <div className="mt-10 text-center"><button onClick={() => setPage(page + 1)} className="btn-ghost">Load more</button></div>}
      </div>
    </div>
  )
}
