import { useEffect, useState } from 'react'
import { Search } from 'lucide-react'
import { tmdb } from '../services/tmdb'
import { Poster } from './ui'

export default function TitleSearch({ onPick, placeholder = 'Search a movie', exclude = [] }) {
  const [q, setQ] = useState('')
  const [res, setRes] = useState([])
  useEffect(() => {
    const t = q.trim()
    if (t.length < 2) { setRes([]); return }
    let ok = true
    const h = setTimeout(() => tmdb.search('movie', { query: t }).then((r) => ok && setRes(r.results.slice(0, 6))).catch(() => ok && setRes([])), 300)
    return () => { ok = false; clearTimeout(h) }
  }, [q])
  const list = res.filter((m) => !exclude.includes(m.id))
  return (
    <div className="relative">
      <Search size={16} className="absolute left-3 top-3 text-mute" />
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={placeholder} aria-label={placeholder} className="input !pl-9" />
      {list.length > 0 && (
        <ul className="absolute z-20 mt-1 w-full overflow-hidden rounded-xl border border-white/10 bg-surface shadow-xl">
          {list.map((m) => (
            <li key={m.id}><button onClick={() => { onPick(m); setQ(''); setRes([]) }} className="flex w-full items-center gap-3 px-3 py-2 text-left text-sm hover:bg-white/10">
              <Poster path={m.poster_path} alt="" size="w92" className="h-10 w-7 shrink-0 rounded" />
              <span className="min-w-0 flex-1 truncate">{m.title}</span><span className="text-xs text-mute">{m.release_date?.slice(0, 4)}</span>
            </button></li>
          ))}
        </ul>
      )}
    </div>
  )
}
