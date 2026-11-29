import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Bookmark, ChevronDown, Eye, FolderOpen, Sparkles, Star } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { Empty, Poster } from '../components/ui'
import WatchStats from '../components/WatchStats'
import Badges from '../components/Badges'
import DeleteAccount from '../components/DeleteAccount'
import LogoutButton from '../components/LogoutButton'
import { GENRES } from '../utils'

export default function Profile() {
  const { user, items, collections } = useApp()
  const [open, setOpen] = useState(null)
  const s = useMemo(() => {
    const watched = items.filter((i) => i.watched)
    const rated = watched.filter((i) => i.myRating)
    const counts = {}
    watched.forEach((i) => (i.genre_ids || []).forEach((g) => GENRES[g] && (counts[GENRES[g]] = (counts[GENRES[g]] || 0) + 1)))
    return {
      watched: watched.sort((a, b) => (b.watchedAt || 0) - (a.watchedAt || 0)),
      avg: rated.length ? (rated.reduce((a, i) => a + i.myRating, 0) / rated.length).toFixed(1) : '–',
      genres: Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 7).map(([name, count]) => ({ name, count }))
    }
  }, [items])
  const stats = [[Eye, 'Watched', s.watched.length], [Bookmark, 'In watchlist', items.length], [Star, 'Avg. your rating', s.avg], [FolderOpen, 'Collections', collections.length]]
  return (
    <div>
      <div className="flex flex-wrap items-center gap-4"><div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-gold text-2xl font-bold text-black">{user.name[0]?.toUpperCase()}</div><div className="min-w-0 flex-1"><h1 className="break-words text-2xl font-bold">{user.name}</h1><p className="break-all text-sm text-mute">{user.email}</p></div><Link to="/wrapped" className="btn-gold w-full sm:ml-auto sm:w-auto"><Sparkles size={16} />My CineWrapped</Link></div>
      <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4">{stats.map(([Icon, l, v]) => <div key={l} className="glass rounded-2xl p-5"><Icon size={20} className="text-gold" /><p className="mt-3 text-3xl font-bold">{v}</p><p className="text-sm text-mute">{l}</p></div>)}</div>
      <WatchStats />
      <Badges />
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section className="glass rounded-2xl p-6"><h2 className="mb-4 font-semibold">Favourite genres</h2>
          {s.genres.length ? <div className="h-64"><ResponsiveContainer><BarChart data={s.genres} layout="vertical" margin={{ left: 10 }}><CartesianGrid stroke="#ffffff10" horizontal={false} /><XAxis type="number" allowDecimals={false} stroke="#A1A1AA" /><YAxis type="category" dataKey="name" width={90} stroke="#A1A1AA" /><Tooltip cursor={{ fill: '#ffffff08' }} contentStyle={{ background: '#181818', border: '1px solid #333', borderRadius: 8 }} /><Bar dataKey="count" name="Watched" fill="#EAB308" radius={[0, 6, 6, 0]} /></BarChart></ResponsiveContainer></div> : <p className="py-16 text-center text-sm text-mute">Mark movies as watched to see your genre breakdown.</p>}
        </section>
        <section className="glass rounded-2xl p-6"><h2 className="mb-4 font-semibold">Your collections</h2>
          {collections.length ? <ul className="space-y-2">{collections.map((c) => {
            const list = items.filter((i) => i.collection === c.id)
            const on = open === c.id
            return (
              <li key={c.id}>
                <button onClick={() => setOpen(on ? null : c.id)} aria-expanded={on} className="flex w-full items-center justify-between rounded-lg bg-white/5 px-4 py-3 text-sm transition hover:bg-white/10">
                  <span className="font-medium">{c.name}</span>
                  <span className="flex items-center gap-2 text-mute">{list.length} {list.length === 1 ? 'title' : 'titles'}<ChevronDown size={16} className={`transition ${on ? 'rotate-180' : ''}`} /></span>
                </button>
                {on && (list.length ? (
                  <div className="no-scrollbar mt-3 flex gap-3 overflow-x-auto pb-2">{list.map((m) => (
                    <Link key={`${m.media}-${m.id}`} to={`/title/${m.media}/${m.id}`} className="w-24 shrink-0">
                      <Poster path={m.poster} alt={m.title} size="w342" className="aspect-[2/3] w-full rounded-lg" />
                      <p className="mt-1 truncate text-xs">{m.title}</p>
                      <p className="text-[10px] text-mute">{m.media === 'tv' ? 'TV Show' : 'Movie'}</p>
                    </Link>
                  ))}</div>
                ) : <p className="mt-3 px-1 text-xs text-mute">This collection is empty. In My Watchlist, use the collection dropdown on a title to add it here.</p>)}
              </li>
            )
          })}</ul> : <p className="py-16 text-center text-sm text-mute">Create collections from My Watchlist.</p>}
        </section>
      </div>
      <h2 className="mb-4 mt-10 text-xl font-semibold">Watch history</h2>
      {s.watched.length ? <div className="no-scrollbar flex gap-4 overflow-x-auto pb-3">{s.watched.map((m) => <Link key={`${m.media}-${m.id}`} to={`/title/${m.media}/${m.id}`} className="w-32 shrink-0"><Poster path={m.poster} alt={m.title} size="w342" className="aspect-[2/3] w-full rounded-xl" /><p className="mt-2 truncate text-sm">{m.title}</p><p className="text-xs text-gold">{m.myRating ? `★ ${m.myRating}/10` : 'Not rated'}</p></Link>)}</div>
        : <Empty icon={Eye} title="No watch history" text="Titles you mark as watched will appear here." to="/watchlist" cta="Open watchlist" />}
      <div className="mt-12 flex flex-col gap-3 border-t border-white/10 pt-6 sm:flex-row">
        <LogoutButton />
        <DeleteAccount />
      </div>
    </div>
  )
}
