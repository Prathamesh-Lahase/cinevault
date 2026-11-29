import { Clapperboard, Eye, Flame, FolderOpen, Ghost, Heart, Laugh, Rocket, Star, Swords, Target, Timer, Trophy } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { useWatchStats } from '../hooks/useWatchStats'

const read = (k, f) => { try { return JSON.parse(localStorage.getItem(k)) ?? f } catch { return f } }
const gcount = (w, g) => w.filter((i) => (i.genre_ids || []).includes(g)).length

export default function Badges() {
  const { items, collections } = useApp()
  const s = useWatchStats()
  const w = items.filter((i) => i.watched)
  const list = [
    [Eye, 'First Watch', 'Mark your first title as watched', w.length, 1],
    [Clapperboard, '10 Movies', 'Watch 10 movies', s.movies, 10],
    [Trophy, 'Cinephile', 'Watch 25 titles', w.length, 25],
    [Ghost, 'Horror Fan', 'Watch 3 horror titles', gcount(w, 27), 3],
    [Laugh, 'Comedy Lover', 'Watch 3 comedies', gcount(w, 35), 3],
    [Rocket, 'Sci-Fi Explorer', 'Watch 3 sci-fi titles', gcount(w, 878), 3],
    [Heart, 'Hopeless Romantic', 'Watch 3 romances', gcount(w, 10749), 3],
    [Swords, 'Action Hero', 'Watch 3 action titles', gcount(w, 28), 3],
    [Star, 'Critic', 'Rate 5 titles', w.filter((i) => i.myRating).length, 5],
    [FolderOpen, 'Curator', 'Create 3 collections', collections.length, 3],
    [Flame, 'On a Roll', 'Watch something 3 days in a row', s.longest, 3],
    [Timer, 'Marathoner', 'Watch 24 hours in total', Math.floor(s.minutes / 60), 24],
    [Target, 'Quiz Whiz', 'Score 8/10 in Guess the Movie', Number(read('cinevault_quiz_best', 0)), 8],
    [Flame, 'Daily Regular', 'Reach a 3-day Daily Challenge streak', read('cinevault_daily_stats', {}).best || 0, 3]
  ]
  const got = list.filter(([, , , v, g]) => v >= g).length
  return (
    <section className="mt-8">
      <h2 className="mb-4 font-semibold">Achievements <span className="text-sm font-normal text-mute">{got}/{list.length} unlocked</span></h2>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {list.map(([Icon, name, desc, v, g]) => {
          const on = v >= g
          return (
            <div key={name} className={`min-w-0 rounded-2xl border p-4 ${on ? 'border-gold/50 bg-gold/10' : 'border-white/10 bg-white/[0.03]'}`}>
              <Icon size={22} className={on ? 'text-gold' : 'text-mute/60'} />
              <p className={`mt-2 text-sm font-semibold ${on ? '' : 'text-mute'}`}>{name}</p>
              <p className="mt-0.5 text-xs text-mute">{desc}</p>
              {on ? <p className="mt-2 text-xs font-medium text-gold">Unlocked</p> : (
                <div className="mt-2"><div className="h-1.5 overflow-hidden rounded-full bg-white/10"><div className="h-full bg-gold/60" style={{ width: `${Math.min(100, (v / g) * 100)}%` }} /></div><p className="mt-1 text-[10px] text-mute">{v}/{g}</p></div>
              )}
            </div>
          )
        })}
      </div>
    </section>
  )
}
