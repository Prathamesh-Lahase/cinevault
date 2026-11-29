import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Flame, Trophy } from 'lucide-react'
import { tmdb } from '../services/tmdb'
import { ErrorBox, Poster } from '../components/ui'

const ROUNDS = 10
const BEST = 'cinevault_quiz_best'
const shuffle = (a) => [...a].sort(() => Math.random() - 0.5)
const readBest = () => { try { return Number(localStorage.getItem(BEST)) || 0 } catch { return 0 } }

export default function Quiz() {
  const [qs, setQs] = useState(null)
  const [err, setErr] = useState(null)
  const [i, setI] = useState(0)
  const [pick, setPick] = useState(null)
  const [score, setScore] = useState(0)
  const [streak, setStreak] = useState(0)
  const [best, setBest] = useState(readBest)
  const [game, setGame] = useState(0)

  useEffect(() => {
    let ok = true
    setQs(null); setErr(null); setI(0); setPick(null); setScore(0); setStreak(0)
    const page = () => 1 + Math.floor(Math.random() * 12)
    Promise.all([page(), page()].map((p) => tmdb.discover('movie', { sort_by: 'popularity.desc', 'vote_count.gte': 1000, page: p })))
      .then((rs) => {
        if (!ok) return
        const pool = [...new Map(rs.flatMap((r) => r.results).filter((m) => m.poster_path).map((m) => [m.id, m])).values()]
        if (pool.length < ROUNDS + 4) throw new Error('Not enough movies to build a quiz. Try again.')
        setQs(shuffle(pool).slice(0, ROUNDS).map((a) => ({ a, opts: shuffle([a, ...shuffle(pool.filter((m) => m.id !== a.id)).slice(0, 3)]) })))
      }).catch((e) => ok && setErr(e))
    return () => { ok = false }
  }, [game])

  if (err) return <div className="pt-4"><ErrorBox error={err} /><button onClick={() => setGame(game + 1)} className="btn-gold mt-4">Try again</button></div>
  if (!qs) return <div className="mx-auto max-w-md pt-4"><div className="shimmer aspect-[2/3] rounded-2xl" /></div>

  const done = i >= ROUNDS
  const q = qs[i]
  const answer = (o) => {
    if (pick) return
    setPick(o)
    if (o.id === q.a.id) { setScore((s) => s + 1); setStreak((s) => s + 1) } else setStreak(0)
  }
  const next = () => {
    if (i + 1 >= ROUNDS && score > best) { try { localStorage.setItem(BEST, String(score)) } catch { /* ignore */ } setBest(score) }
    setI(i + 1); setPick(null)
  }

  return (
    <div className="mx-auto max-w-md">
      <h1 className="text-3xl font-bold tracking-tight">Guess the Movie</h1>
      <p className="mt-1 text-sm text-mute">Name the movie from its blurred poster. {ROUNDS} rounds.</p>
      {done ? (
        <div className="glass mt-6 rounded-3xl p-8 text-center">
          <Trophy className="mx-auto text-gold" size={40} />
          <p className="mt-3 text-5xl font-extrabold text-gold">{score}/{ROUNDS}</p>
          <p className="mt-2 text-mute">{score === ROUNDS ? 'Perfect score. True cinephile!' : score >= 7 ? 'Great run!' : score >= 4 ? 'Not bad. Go again?' : 'Time to binge more movies.'}</p>
          <p className="mt-1 text-sm text-mute">Best: {best}/{ROUNDS}</p>
          <div className="mt-6 flex flex-col gap-2"><button onClick={() => setGame(game + 1)} className="btn-gold">Play again</button><Link to="/explore" className="btn-ghost">Explore movies</Link></div>
        </div>
      ) : (
        <>
          <div className="mt-4 flex items-center justify-between text-sm">
            <span>Round {i + 1}/{ROUNDS}</span>
            <span className="flex items-center gap-3 text-mute"><span>Score <b className="text-white">{score}</b></span><span className="flex items-center gap-1 text-gold"><Flame size={14} />{streak}</span><span>Best {best}</span></span>
          </div>
          <div className="relative mx-auto mt-4 aspect-[2/3] w-60 overflow-hidden rounded-2xl ring-1 ring-white/10">
            <Poster path={q.a.poster_path} alt={pick ? q.a.title : 'Blurred movie poster'} className={`h-full w-full transition duration-700 ${pick ? '' : 'scale-110 blur-xl'}`} />
          </div>
          <p className="mt-3 text-center text-xs text-mute">Released {q.a.release_date?.slice(0, 4) || 'unknown'}</p>
          <div className="mt-4 grid gap-2">
            {q.opts.map((o) => {
              const right = pick && o.id === q.a.id
              const wrong = pick && pick.id === o.id && o.id !== q.a.id
              return <button key={o.id} onClick={() => answer(o)} disabled={!!pick} className={`rounded-xl px-4 py-3 text-left text-sm font-medium transition ${right ? 'bg-green-500/20 text-green-300 ring-1 ring-green-500/50' : wrong ? 'bg-red-500/20 text-red-300 ring-1 ring-red-500/50' : 'bg-white/5 hover:bg-white/10 disabled:opacity-60'}`}>{o.title}</button>
            })}
          </div>
          {pick && <button onClick={next} className="btn-gold mt-4 w-full">{i + 1 >= ROUNDS ? 'See results' : 'Next'}</button>}
        </>
      )}
    </div>
  )
}
