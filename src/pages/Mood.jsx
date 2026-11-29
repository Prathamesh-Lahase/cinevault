import { useEffect, useState } from 'react'
import { Brain, Flame, Heart, Laugh, Moon, Search, Smile, Swords } from 'lucide-react'
import { tmdb } from '../services/tmdb'
import MovieCard from '../components/MovieCard'
import { Empty, ErrorBox, Grid, SkeletonCard } from '../components/ui'
import { norm } from '../utils'

const MOODS = [
  { name: 'Happy Days', icon: Laugh, g: '35|10751' },
  { name: 'Mind Bending', icon: Brain, g: '878|9648' },
  { name: 'Dark & Intense', icon: Moon, g: '53|27|80' },
  { name: 'Romantic Nights', icon: Heart, g: '10749' },
  { name: 'Action Rush', icon: Swords, g: '28|12' },
  { name: 'Feel Good', icon: Smile, g: '35|10402|16' },
  { name: 'Mystery Mode', icon: Search, g: '9648|80' },
  { name: 'Emotional Journey', icon: Flame, g: '18' }
]

export default function Mood() {
  const [mood, setMood] = useState(null)
  const [page, setPage] = useState(1)
  const [res, setRes] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  useEffect(() => {
    if (!mood) return
    let ok = true
    setLoading(true); setError(null)
    tmdb.discover('movie', { with_genres: mood.g, sort_by: 'popularity.desc', 'vote_count.gte': 300, 'vote_average.gte': 6.5, page })
      .then((r) => ok && setRes(r.results)).catch((e) => ok && setError(e)).finally(() => ok && setLoading(false))
    return () => { ok = false }
  }, [mood, page])
  return (
    <div>
      <h1 className="text-3xl font-bold tracking-tight">Find Your Mood</h1>
      <p className="mt-1 text-mute">Pick a feeling and we will pull matching films from TMDB.</p>
      <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
        {MOODS.map((m) => (
          <button key={m.name} onClick={() => { setMood(m); setPage(1) }} aria-pressed={mood?.name === m.name} className={`flex flex-col items-start gap-6 rounded-2xl p-5 text-left transition hover:-translate-y-1 ${mood?.name === m.name ? 'bg-gold text-black' : 'glass hover:border-gold/50'}`}>
            <m.icon size={26} className={mood?.name === m.name ? '' : 'text-gold'} /><span className="font-semibold">{m.name}</span>
          </button>
        ))}
      </div>
      <div className="mt-10">
        {!mood ? <Empty icon={Smile} title="How are you feeling?" text="Choose a mood above to see movies that fit." />
          : error ? <ErrorBox error={error} /> : (
            <>
              <div className="mb-4 flex items-center justify-between"><h2 className="text-xl font-semibold">{mood.name}</h2><button onClick={() => setPage((p) => (p % 5) + 1)} className="btn-ghost">Show different picks</button></div>
              <Grid>{loading ? Array.from({ length: 12 }, (_, i) => <SkeletonCard key={i} />) : res.map((m) => <MovieCard key={m.id} m={norm(m, 'movie')} />)}</Grid>
            </>
          )}
      </div>
    </div>
  )
}
