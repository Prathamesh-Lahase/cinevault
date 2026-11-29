import { useMemo } from 'react'
import { Download, Sparkles } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { Empty } from '../components/ui'
import { GENRES } from '../utils'
import { fmtTime, useWatchStats } from '../hooks/useWatchStats'

const PERSONAS = { Action: 'The Adrenaline Chaser', Comedy: 'The Mood Lifter', Drama: 'The Deep Feeler', Horror: 'The Thrill Seeker', 'Sci-Fi': 'The Mind Traveller', Romance: 'The Hopeless Romantic', Thriller: 'The Edge-of-Seat Detective', Animation: 'The Forever Kid', Crime: 'The Armchair Detective', Fantasy: 'The Dreamer', Mystery: 'The Puzzle Solver', Adventure: 'The Explorer' }

export default function Wrapped() {
  const { user, items } = useApp()
  const year = new Date().getFullYear()
  const w = useMemo(() => {
    const watched = items.filter((i) => i.watched)
    const counts = {}
    watched.forEach((i) => (i.genre_ids || []).forEach((g) => GENRES[g] && (counts[GENRES[g]] = (counts[GENRES[g]] || 0) + 1)))
    const genres = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 3)
    const rated = watched.filter((i) => i.myRating)
    return {
      n: watched.length, shows: watched.filter((i) => i.media === 'tv').length, genres,
      avg: rated.length ? (rated.reduce((a, i) => a + i.myRating, 0) / rated.length).toFixed(1) : null,
      top: [...rated].sort((a, b) => b.myRating - a.myRating)[0],
      persona: PERSONAS[genres[0]?.[0]] || 'The Cinephile'
    }
  }, [items])

  const st = useWatchStats()
  if (!w.n) return <Empty icon={Sparkles} title="No CineWrapped yet" text="Mark a few titles as watched and rate them. Your personal recap will appear here." to="/watchlist" cta="Open watchlist" />

  const download = () => {
    const c = document.createElement('canvas'); c.width = 1080; c.height = 1350
    const x = c.getContext('2d')
    const g = x.createLinearGradient(0, 0, 1080, 1350); g.addColorStop(0, '#2a2008'); g.addColorStop(1, '#090909')
    x.fillStyle = g; x.fillRect(0, 0, 1080, 1350)
    const t = (s, size, color, y, weight = 700) => { x.fillStyle = color; x.font = `${weight} ${size}px Outfit, sans-serif`; x.fillText(s, 80, y, 920) }
    t('CINEVAULT', 40, '#EAB308', 110)
    t(`${user.name}'s CineWrapped ${year}`, 60, '#FFFFFF', 200, 800)
    t(String(w.n), 260, '#EAB308', 520, 800)
    t(`title${w.n === 1 ? '' : 's'} watched${w.shows ? ` (${w.shows} TV)` : ''}`, 44, '#A1A1AA', 590)
    if (st.minutes) t(`${fmtTime(st.minutes)} of watch time`, 44, '#EAB308', 655)
    t('You are', 36, '#A1A1AA', 740)
    t(w.persona, 76, '#FFFFFF', 830, 800)
    w.genres.forEach(([n, c], i) => t(`${i + 1}. ${n} (${c})`, 46, '#FFFFFF', 960 + i * 70))
    if (st.busiest) t(`Busiest month: ${st.busiest}`, 38, '#A1A1AA', 1170)
    if (w.avg) t(`Average rating ${w.avg}/10`, 40, '#EAB308', 1230)
    t(window.location.host, 32, '#A1A1AA', 1290)
    const a = document.createElement('a'); a.href = c.toDataURL('image/png'); a.download = `cinewrapped-${year}.png`; a.click()
  }

  return (
    <div className="mx-auto max-w-md">
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-amber-900/40 via-bg to-bg p-8 ring-1 ring-gold/30">
        <p className="text-sm font-bold tracking-widest text-gold">CINEVAULT</p>
        <h1 className="mt-2 text-2xl font-extrabold">{user.name}’s CineWrapped {year}</h1>
        <p className="mt-8 text-7xl font-extrabold text-gold">{w.n}</p>
        <p className="text-mute">title{w.n === 1 ? '' : 's'} watched{w.shows ? ` (${w.shows} TV)` : ''}</p>
        {st.minutes > 0 && <p className="mt-4 text-2xl font-bold text-gold">{fmtTime(st.minutes)}<span className="text-sm font-normal text-mute"> of watch time</span></p>}
        {st.busiest && <p className="text-sm text-mute">Busiest month: {st.busiest}</p>}
        <p className="mt-8 text-sm text-mute">You are</p>
        <p className="text-3xl font-extrabold">{w.persona}</p>
        {w.genres.length > 0 && <ol className="mt-6 space-y-1 text-lg">{w.genres.map(([n, c], i) => <li key={n}><span className="text-gold">{i + 1}.</span> {n} <span className="text-mute">({c})</span></li>)}</ol>}
        {w.avg && <p className="mt-6 text-gold">Average rating {w.avg}/10</p>}
        {w.top && <p className="mt-1 text-sm text-mute">Top pick: {w.top.title} ({w.top.myRating}/10)</p>}
      </div>
      <button onClick={download} className="btn-gold mt-5 w-full"><Download size={16} />Download share card</button>
    </div>
  )
}
