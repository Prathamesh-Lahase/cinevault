import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Copy, Flame } from 'lucide-react'
import { tmdb } from '../services/tmdb'
import { useFetch } from '../hooks/useFetch'
import { dayKey } from '../hooks/useWatchStats'
import { useToast } from '../context/ToastContext'
import TitleSearch from '../components/TitleSearch'
import { ErrorBox, Poster } from '../components/ui'

const TRIES = 5, SAVE = 'cinevault_daily', STATS = 'cinevault_daily_stats'
const read = (k, f) => { try { return JSON.parse(localStorage.getItem(k)) ?? f } catch { return f } }
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch { /* ignore */ } }
const seedOf = (s) => { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h }
const esc = (w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const mask = (text, title) => title.split(/\s+/).filter((w) => w.length > 2).reduce((o, w) => o.replace(new RegExp(esc(w), 'gi'), '▮▮▮▮'), text)

// Same date gives the same movie: the date picks a page and a position in TMDB's most-voted list.
async function loadPuzzle(key) {
  const seed = seedOf(key)
  const r = await tmdb.discover('movie', { sort_by: 'vote_count.desc', 'vote_count.gte': 3000, page: 1 + (seed % 25) })
  const good = r.results.filter((m) => m.poster_path && m.overview)
  const pool = good.length ? good : r.results
  return tmdb.details('movie', pool[(seed >> 3) % pool.length].id)
}

export default function Daily() {
  const today = dayKey(Date.now()), yesterday = dayKey(Date.now() - 864e5)
  const { data: d, loading, error } = useFetch(() => loadPuzzle(today), [today])
  const toast = useToast()
  const [st, setSt] = useState(() => { const s = read(SAVE, null); return s?.date === today ? s : { date: today, guesses: [], done: false, won: false } })
  const [stats, setStats] = useState(() => read(STATS, { streak: 0, best: 0, played: 0, wins: 0, lastWin: '' }))
  const live = stats.lastWin === today || stats.lastWin === yesterday ? stats.streak : 0

  const guess = (m) => {
    if (st.done || !d || st.guesses.some((g) => g.id === m.id)) return
    const ok = m.id === d.id
    const guesses = [...st.guesses, { id: m.id, title: m.title, ok }]
    const next = { date: today, guesses, done: ok || guesses.length >= TRIES, won: ok }
    setSt(next); write(SAVE, next)
    if (next.done) {
      const streak = ok ? (stats.lastWin === yesterday ? stats.streak + 1 : 1) : 0
      const s2 = { streak, best: Math.max(stats.best, streak), played: stats.played + 1, wins: stats.wins + (ok ? 1 : 0), lastWin: ok ? today : stats.lastWin }
      setStats(s2); write(STATS, s2)
    }
  }
  const share = async () => {
    const text = `🎬 CineVault Daily ${today}\n${st.won ? st.guesses.length : 'X'}/${TRIES} ${st.guesses.map((g) => (g.ok ? '🟩' : '🟥')).join('')}\n${window.location.origin}/daily`
    try { await navigator.clipboard.writeText(text); toast('Result copied') } catch { toast('Could not copy', 'error') }
  }

  if (error) return <div className="pt-4"><ErrorBox error={error} /></div>
  if (loading || !d) return <div className="mx-auto max-w-lg"><div className="shimmer h-64 rounded-2xl" /></div>
  const wrong = st.guesses.filter((g) => !g.ok).length
  const crew = d.credits?.crew?.find((c) => c.job === 'Director')?.name
  const clues = [
    ['Basics', `${d.release_date?.slice(0, 4) || '?'} · ${d.genres?.map((g) => g.name).join(', ') || 'Unknown genre'}${d.runtime ? ` · ${d.runtime} min` : ''}`],
    ['Plot', `${mask(d.overview || '', d.title).slice(0, 260)}…`],
    ['Director', crew || 'Unknown'],
    ['Starring', d.credits?.cast?.slice(0, 3).map((c) => c.name).join(', ') || 'Unknown'],
    ['Poster', null]
  ].slice(0, st.done ? 5 : Math.min(1 + wrong, 5))

  return (
    <div className="mx-auto max-w-lg">
      <div className="flex items-center justify-between gap-3">
        <div><h1 className="text-3xl font-bold tracking-tight">Daily Challenge</h1><p className="mt-1 text-sm text-mute">Guess today’s movie in {TRIES} tries. New one every day.</p></div>
        <div className="glass shrink-0 rounded-2xl px-4 py-2 text-center"><p className="flex items-center justify-center gap-1 text-xl font-bold text-gold"><Flame size={18} />{live}</p><p className="text-[10px] text-mute">day streak</p></div>
      </div>
      <div className="mt-6 space-y-3">
        {clues.map(([label, text]) => (
          <div key={label} className="rounded-xl bg-card p-4 ring-1 ring-white/5">
            <p className="text-xs uppercase tracking-wider text-gold">{label}</p>
            {text ? <p className="mt-1 text-sm text-zinc-200">{text}</p> : <div className="mx-auto mt-2 aspect-[2/3] w-36 overflow-hidden rounded-xl"><Poster path={d.poster_path} alt={st.done ? d.title : 'Blurred poster'} className={`h-full w-full ${st.done ? '' : 'scale-110 blur-md'}`} /></div>}
          </div>
        ))}
      </div>
      {st.guesses.length > 0 && <ul className="mt-4 space-y-1.5">{st.guesses.map((g) => <li key={g.id} className={`rounded-lg px-3 py-2 text-sm ${g.ok ? 'bg-green-500/15 text-green-300' : 'bg-red-500/10 text-red-300'}`}>{g.ok ? '✓' : '✗'} {g.title}</li>)}</ul>}
      {!st.done ? <div className="mt-4"><TitleSearch onPick={guess} placeholder={`Guess ${st.guesses.length + 1} of ${TRIES}: search a movie`} exclude={st.guesses.map((g) => g.id)} /></div> : (
        <div className="glass mt-6 rounded-2xl p-6 text-center">
          <p className="text-lg font-bold">{st.won ? `Got it in ${st.guesses.length}/${TRIES}!` : 'Not today.'}</p>
          <p className="mt-1 text-sm text-mute">The movie was <Link to={`/title/movie/${d.id}`} className="font-semibold text-gold hover:underline">{d.title}</Link>. Come back tomorrow for a new one.</p>
          <button onClick={share} className="btn-gold mt-4"><Copy size={16} />Copy result</button>
          <p className="mt-3 text-xs text-mute">Played {stats.played} · Won {stats.wins} · Best streak {stats.best}</p>
        </div>
      )}
    </div>
  )
}
