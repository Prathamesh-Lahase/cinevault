import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Lock } from 'lucide-react'
import { fb } from '../services/firebase'
import { useApp } from '../context/AppContext'
import MovieCard from '../components/MovieCard'
import { Empty, Grid, SkeletonCard } from '../components/ui'

export default function PublicWatchlist() {
  const { uid } = useParams()
  const { user } = useApp()
  const [s, setS] = useState({ loading: true, data: null, error: false })
  const [tab, setTab] = useState('all')

  useEffect(() => {
    let ok = true
    setS({ loading: true, data: null, error: false })
    if (!fb) { setS({ loading: false, data: null, error: false }); return }
    fb.getShared(uid).then((data) => ok && setS({ loading: false, data, error: false })).catch(() => ok && setS({ loading: false, data: null, error: true }))
    return () => { ok = false }
  }, [uid])

  const d = s.data
  const list = useMemo(() => (d?.items || []).filter((i) => tab === 'all' || (tab === 'want' ? !i.watched : tab === 'watched' ? i.watched : i.collection === tab)), [d, tab])

  if (s.loading) return <Grid>{Array.from({ length: 12 }, (_, i) => <SkeletonCard key={i} />)}</Grid>
  if (s.error) return <Empty icon={Lock} title="Could not load this watchlist" text="Check your connection and try again." />
  if (!d) return <Empty icon={Lock} title="This watchlist is private" text="It does not exist, or its owner has turned off sharing." to="/explore" cta="Explore movies" />

  const watched = d.items.filter((i) => i.watched).length
  const tabs = [['all', 'All'], ['want', 'Want to Watch'], ['watched', 'Watched'], ...(d.collections || []).map((c) => [c.id, c.name])]
  return (
    <div>
      <h1 className="break-words text-3xl font-bold tracking-tight">{d.name}’s Watchlist</h1>
      <p className="mt-1 text-sm text-mute">{d.items.length} {d.items.length === 1 ? 'title' : 'titles'} · {watched} watched</p>
      <div className="no-scrollbar mt-5 flex gap-2 overflow-x-auto border-b border-white/10 pb-3">
        {tabs.map(([id, label]) => <button key={id} onClick={() => setTab(id)} className={`shrink-0 rounded-full px-4 py-1.5 text-sm ${tab === id ? 'bg-gold text-black' : 'bg-white/5 text-mute hover:text-white'}`}>{label}</button>)}
      </div>
      <div className="mt-6">
        {list.length ? (
          <Grid>{list.map((m) => (
            <div key={`${m.media}-${m.id}`}>
              <MovieCard m={m} />
              {m.watched && m.myRating ? <p className="mt-1 text-xs text-gold">Rated {m.myRating}/10</p> : null}
            </div>
          ))}</Grid>
        ) : <Empty title="Nothing here" text="No titles in this section yet." />}
      </div>
      {!user && <div className="mt-12 rounded-2xl border border-white/10 bg-white/5 p-6 text-center"><p className="font-semibold">Build your own watchlist</p><p className="mt-1 text-sm text-mute">Save titles, rate them and share your list.</p><Link to="/signup" className="btn-gold mt-4">Create free account</Link></div>}
    </div>
  )
}
