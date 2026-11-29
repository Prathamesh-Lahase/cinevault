import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Shuffle } from 'lucide-react'
import { tmdb } from '../services/tmdb'
import { useFetch } from '../hooks/useFetch'
import { ErrorBox, Poster } from '../components/ui'
import WatchButton from '../components/WatchButton'
import { norm } from '../utils'

const PERIODS = { Any: null, '2020s': ['2020-01-01', '2029-12-31'], '2010s': ['2010-01-01', '2019-12-31'], '2000s': ['2000-01-01', '2009-12-31'], '1990s': ['1990-01-01', '1999-12-31'], Classics: ['1900-01-01', '1989-12-31'] }

export default function Roulette() {
  const genres = useFetch(() => tmdb.genres('movie'), [])
  const reel = useFetch(tmdb.popular, [])
  const [sel, setSel] = useState([])
  const [minR, setMinR] = useState(6.5)
  const [period, setPeriod] = useState('Any')
  const [spinning, setSpinning] = useState(false)
  const [tick, setTick] = useState(0)
  const [pick, setPick] = useState(null)
  const [err, setErr] = useState(null)
  const timer = useRef()
  useEffect(() => () => clearInterval(timer.current), [])

  const posters = (reel.data?.results || []).filter((m) => m.poster_path)
  const spin = async () => {
    setSpinning(true); setPick(null); setErr(null)
    timer.current = setInterval(() => setTick((t) => t + 1), 90)
    try {
      const p = { sort_by: 'popularity.desc', 'vote_average.gte': minR, 'vote_count.gte': 200, page: 1 + Math.floor(Math.random() * 5) }
      if (sel.length) p.with_genres = sel.join('|')
      const per = PERIODS[period]
      if (per) { p['primary_release_date.gte'] = per[0]; p['primary_release_date.lte'] = per[1] }
      const [r] = await Promise.all([tmdb.discover('movie', p), new Promise((ok) => setTimeout(ok, 2200))])
      const list = r.results.filter((m) => m.poster_path)
      if (!list.length) setErr(new Error('No movies match these filters. Try fewer genres or a lower rating.'))
      else setPick(list[Math.floor(Math.random() * list.length)])
    } catch (e) { setErr(e) } finally { clearInterval(timer.current); setSpinning(false) }
  }
  const shown = spinning ? posters[tick % Math.max(posters.length, 1)] : pick
  return (
    <div>
      <h1 className="text-3xl font-bold tracking-tight">Movie Roulette</h1>
      <p className="mt-1 text-mute">Set your filters and let fate pick tonight’s movie.</p>
      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_320px]">
        <div className="glass space-y-6 rounded-3xl p-6">
          <div><h2 className="mb-3 text-sm font-semibold">Genres {sel.length ? `(${sel.length})` : '(any)'}</h2>
            <div className="flex flex-wrap gap-2">{genres.data?.genres?.map((g) => <button key={g.id} aria-pressed={sel.includes(g.id)} onClick={() => setSel((s) => (s.includes(g.id) ? s.filter((x) => x !== g.id) : [...s, g.id]))} className={`rounded-full px-3 py-1.5 text-sm ${sel.includes(g.id) ? 'bg-gold text-black' : 'bg-white/5 text-mute hover:text-white'}`}>{g.name}</button>)}</div>
            {genres.error && <ErrorBox error={genres.error} />}</div>
          <div><label htmlFor="r" className="mb-2 block text-sm font-semibold">Minimum rating: <span className="text-gold">{minR.toFixed(1)}</span></label><input id="r" type="range" min="0" max="9" step="0.5" value={minR} onChange={(e) => setMinR(Number(e.target.value))} className="w-full accent-yellow-500" /></div>
          <div><h2 className="mb-3 text-sm font-semibold">Release period</h2><div className="flex flex-wrap gap-2">{Object.keys(PERIODS).map((p) => <button key={p} aria-pressed={period === p} onClick={() => setPeriod(p)} className={`rounded-full px-3 py-1.5 text-sm ${period === p ? 'bg-gold text-black' : 'bg-white/5 text-mute hover:text-white'}`}>{p}</button>)}</div></div>
          <button onClick={spin} disabled={spinning} className="btn-gold w-full !py-3 text-base"><Shuffle size={18} className={spinning ? 'animate-spin' : ''} />{spinning ? 'Spinning…' : pick ? 'Spin again' : 'Spin the roulette'}</button>
        </div>
        <div className="text-center">
          <div className={`mx-auto aspect-[2/3] w-60 overflow-hidden rounded-2xl ring-2 ${pick ? 'ring-gold shadow-[0_0_40px_rgba(234,179,8,.25)]' : 'ring-white/10'}`}>
            {shown ? <Poster path={shown.poster_path} alt={shown.title} className={`h-full w-full ${spinning ? 'blur-[2px]' : ''}`} /> : <div className="flex h-full items-center justify-center bg-card p-6 text-sm text-mute">Your movie appears here</div>}
          </div>
          {err && <div className="mt-4 text-left"><ErrorBox error={err} /></div>}
          {pick && !spinning && (
            <div className="mt-5"><h2 className="text-xl font-bold">{pick.title}</h2><p className="text-sm text-mute">{pick.release_date?.slice(0, 4)} · ★ {pick.vote_average.toFixed(1)}</p>
              <div className="mt-4 flex flex-col gap-2"><Link to={`/title/movie/${pick.id}`} className="btn-gold">View Details</Link><WatchButton m={norm(pick, 'movie')} className="btn-ghost" /></div></div>
          )}
        </div>
      </div>
    </div>
  )
}
