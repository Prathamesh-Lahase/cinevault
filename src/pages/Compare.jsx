import { Link, useSearchParams } from 'react-router-dom'
import { tmdb } from '../services/tmdb'
import { useFetch } from '../hooks/useFetch'
import TitleSearch from '../components/TitleSearch'
import { ErrorBox, Poster } from '../components/ui'

const money = (n) => (!n ? '–' : n >= 1e9 ? `$${(n / 1e9).toFixed(2)}B` : `$${Math.round(n / 1e6)}M`)
const ROWS = [
  ['Rating', (x) => (x.vote_average ? x.vote_average.toFixed(1) : '–'), (x) => x.vote_average],
  ['Votes', (x) => (x.vote_count || 0).toLocaleString('en-US'), (x) => x.vote_count],
  ['Runtime', (x) => (x.runtime ? `${x.runtime} min` : '–')],
  ['Release', (x) => x.release_date || '–'],
  ['Budget', (x) => money(x.budget)],
  ['Revenue', (x) => money(x.revenue), (x) => x.revenue],
  ['Genres', (x) => x.genres?.map((g) => g.name).join(', ') || '–'],
  ['Director', (x) => x.credits?.crew?.find((c) => c.job === 'Director')?.name || '–'],
  ['Starring', (x) => x.credits?.cast?.slice(0, 3).map((c) => c.name).join(', ') || '–']
]

function Slot({ label, d, loading, onPick, onClear }) {
  return (
    <div className="min-w-0">
      <p className="mb-1.5 text-xs uppercase tracking-wider text-mute">{label}</p>
      {loading ? <div className="shimmer h-14 rounded-xl" /> : d ? (
        <div className="flex items-center gap-3 rounded-xl bg-card p-2 ring-1 ring-white/5">
          <Poster path={d.poster_path} alt="" size="w92" className="h-14 w-10 shrink-0 rounded-lg" />
          <div className="min-w-0 flex-1"><p className="truncate text-sm font-medium">{d.title}</p><p className="text-xs text-mute">{d.release_date?.slice(0, 4)}</p></div>
          <button onClick={onClear} className="btn-ghost !px-3 !py-1.5 text-xs">Change</button>
        </div>
      ) : <TitleSearch onPick={(m) => onPick(m.id)} placeholder="Search a movie" />}
    </div>
  )
}

export default function Compare() {
  const [sp, setSp] = useSearchParams()
  const a = sp.get('a'), b = sp.get('b')
  const A = useFetch(() => (a ? tmdb.details('movie', a) : Promise.resolve(null)), [a])
  const B = useFetch(() => (b ? tmdb.details('movie', b) : Promise.resolve(null)), [b])
  const set = (k) => (v) => { const n = new URLSearchParams(sp); v ? n.set(k, v) : n.delete(k); setSp(n, { replace: true }) }
  const both = A.data && B.data
  return (
    <div>
      <h1 className="text-3xl font-bold tracking-tight">Compare Movies</h1>
      <p className="mt-1 text-sm text-mute">Pick two movies and see how they stack up. The better value is highlighted.</p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <Slot label="Movie 1" d={A.data} loading={a && A.loading} onPick={set('a')} onClear={() => set('a')('')} />
        <Slot label="Movie 2" d={B.data} loading={b && B.loading} onPick={set('b')} onClear={() => set('b')('')} />
      </div>
      {(A.error || B.error) && <div className="mt-4"><ErrorBox error={A.error || B.error} /></div>}
      {both ? (
        <div className="mt-8">
          <div className="grid grid-cols-2 gap-3">
            {[A.data, B.data].map((x) => (
              <Link key={x.id} to={`/title/movie/${x.id}`} className="min-w-0 text-center">
                <Poster path={x.poster_path} alt={x.title} size="w342" className="mx-auto aspect-[2/3] w-full max-w-[10rem] rounded-xl ring-1 ring-white/10" />
                <p className="mt-2 break-words text-sm font-semibold">{x.title}</p>
              </Link>
            ))}
          </div>
          {ROWS.map(([label, fmt, num]) => {
            const v = num ? [num(A.data), num(B.data)] : null
            const win = v && v[0] !== v[1] && v[0] > 0 && v[1] > 0 ? (v[0] > v[1] ? 0 : 1) : -1
            return (
              <div key={label} className="mt-4">
                <p className="text-center text-xs uppercase tracking-wider text-mute">{label}</p>
                <div className="mt-1 grid grid-cols-2 gap-3">
                  {[A.data, B.data].map((x, i) => <div key={x.id + '-' + i} className={`min-w-0 break-words rounded-xl bg-card p-3 text-center text-sm ${win === i ? 'font-semibold text-gold ring-1 ring-gold' : ''}`}>{fmt(x)}</div>)}
                </div>
              </div>
            )
          })}
        </div>
      ) : !a && !b && <p className="mt-10 text-center text-sm text-mute">Search for two movies above to start comparing.</p>}
    </div>
  )
}
