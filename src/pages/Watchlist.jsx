import { memo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Bookmark, Check, FolderPlus, Search, Trash2, X } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { useToast } from '../context/ToastContext'
import ShareWatchlist from '../components/ShareWatchlist'
import { Empty, Poster } from '../components/ui'

const Item = memo(function Item({ m }) {
  const { collections, remove, toggleWatched, rate, moveTo } = useApp()
  const toast = useToast()
  return (
    <div className="flex min-w-0 gap-3 rounded-xl bg-card p-3 ring-1 ring-white/5">
      <Link to={`/title/${m.media}/${m.id}`} className="w-20 shrink-0"><Poster path={m.poster} alt={m.title} size="w342" className="aspect-[2/3] w-full rounded-lg" /></Link>
      <div className="flex min-w-0 flex-1 flex-col">
        <Link to={`/title/${m.media}/${m.id}`} className="truncate font-medium hover:text-gold">{m.title}</Link>
        <p className="text-xs text-mute">{m.year || 'TBA'} · {m.media === 'tv' ? 'TV' : 'Movie'} · TMDB {m.rating ? m.rating.toFixed(1) : 'NR'}</p>
        <div className="mt-auto flex flex-wrap items-center gap-2 pt-2">
          <button onClick={() => { toggleWatched(m); toast(m.watched ? 'Moved back to Want to Watch' : 'Marked as watched') }} className={`btn !px-3 !py-1.5 text-xs ${m.watched ? 'bg-gold text-black' : 'bg-white/10 hover:bg-white/20'}`}><Check size={14} />{m.watched ? 'Watched' : 'Mark watched'}</button>
          {m.watched && <select aria-label="Your rating" value={m.myRating || ''} onChange={(e) => rate(m, e.target.value ? Number(e.target.value) : null)} className="input !w-auto max-w-full !py-1 text-xs"><option value="">Rate</option>{[10, 9, 8, 7, 6, 5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n}/10</option>)}</select>}
          {collections.length > 0 && <select aria-label="Collection" value={m.collection || ''} onChange={(e) => moveTo(m, e.target.value)} className="input !w-auto !py-1 text-xs"><option value="">No collection</option>{collections.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>}
          <button onClick={() => { remove(m); toast('Removed from watchlist') }} aria-label={`Remove ${m.title}`} className="ml-auto p-1.5 text-mute hover:text-red-400"><Trash2 size={16} /></button>
        </div>
      </div>
    </div>
  )
})

export default function Watchlist() {
  const { items, collections, addCollection, removeCollection } = useApp()
  const toast = useToast()
  const [tab, setTab] = useState('want')
  const [q, setQ] = useState('')
  const [name, setName] = useState('')
  const filtered = items.filter((i) => i.title.toLowerCase().includes(q.toLowerCase()) && (tab === 'want' ? !i.watched : tab === 'watched' ? i.watched : i.collection === tab))
  const tabs = [['want', `Want to Watch (${items.filter((i) => !i.watched).length})`], ['watched', `Watched (${items.filter((i) => i.watched).length})`], ...collections.map((c) => [c.id, c.name])]
  const col = collections.find((c) => c.id === tab)
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3"><h1 className="text-3xl font-bold tracking-tight">My Watchlist</h1><ShareWatchlist /></div>
      <div className="mt-5 flex flex-wrap gap-3">
        <div className="relative min-w-[220px] flex-1"><Search size={16} className="absolute left-3 top-3 text-mute" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search your saved titles" aria-label="Search saved" className="input !pl-9" /></div>
        <form onSubmit={(e) => { e.preventDefault(); addCollection(name); if (name.trim()) toast(`Collection "${name.trim()}" created`); setName('') }} className="flex gap-2"><input value={name} onChange={(e) => setName(e.target.value)} placeholder="New collection" aria-label="New collection name" className="input !w-44" /><button className="btn-ghost" aria-label="Create collection"><FolderPlus size={16} />Create</button></form>
      </div>
      <div className="no-scrollbar mt-5 flex gap-2 overflow-x-auto border-b border-white/10 pb-3">
        {tabs.map(([id, label]) => <button key={id} onClick={() => setTab(id)} className={`shrink-0 rounded-full px-4 py-1.5 text-sm ${tab === id ? 'bg-gold text-black' : 'bg-white/5 text-mute hover:text-white'}`}>{label}</button>)}
      </div>
      {col && <button onClick={() => { removeCollection(col.id); setTab('want'); toast('Collection deleted') }} className="mt-3 flex items-center gap-1 text-xs text-mute hover:text-red-400"><X size={14} />Delete collection “{col.name}” (titles stay in your watchlist)</button>}
      <div className="mt-6 grid gap-4 md:grid-cols-2">{filtered.map((m) => <Item key={`${m.media}-${m.id}`} m={m} />)}</div>
      {!filtered.length && (q ? <Empty icon={Search} title="No matches" text="None of your saved titles match that search." />
        : <Empty icon={Bookmark} title={tab === 'watched' ? 'Nothing watched yet' : 'Nothing here yet'} text={tab === 'watched' ? 'Mark titles as watched and they will show up here.' : 'Find something worth saving.'} to="/explore" cta="Explore titles" />)}
    </div>
  )
}
