import { Link } from 'react-router-dom'
import { Info, Sparkles, Star } from 'lucide-react'
import { useFetch } from '../hooks/useFetch'
import { tmdb } from '../services/tmdb'
import { useApp } from '../context/AppContext'
import Row from '../components/Row'
import WatchButton from '../components/WatchButton'
import { ErrorBox, Empty } from '../components/ui'
import { img, norm } from '../utils'

export default function Home() {
  const { user, items } = useApp()
  const { data, loading, error } = useFetch(tmdb.trending, [])
  const hero = data?.results?.find((m) => m.backdrop_path)
  const seed = items[0]
  return (
    <div>
      {error ? <div className="pt-4"><ErrorBox error={error} /></div> : loading ? <div className="shimmer h-[60vh] rounded-3xl" /> : hero && (
        <section className="relative -mx-4 flex min-h-[62vh] items-end overflow-hidden rounded-3xl sm:mx-0">
          <img src={img(hero.backdrop_path, 'w1280')} alt="" className="absolute inset-0 h-full w-full object-cover" fetchpriority="high" />
          <div className="absolute inset-0 bg-gradient-to-t from-bg via-bg/60 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-r from-bg/90 via-transparent to-transparent" />
          <div className="relative max-w-2xl p-6 sm:p-12">
            <p className="mb-2 text-sm text-gold">Trending this week</p>
            <h1 className="text-4xl font-extrabold leading-tight tracking-tight sm:text-6xl">{hero.title}</h1>
            <p className="mt-3 flex items-center gap-3 text-sm text-mute"><span className="flex items-center gap-1 text-gold"><Star size={14} fill="currentColor" />{hero.vote_average.toFixed(1)}</span>{hero.release_date?.slice(0, 4)}</p>
            <p className="mt-4 line-clamp-3 text-sm text-zinc-300 sm:text-base">{hero.overview}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link to={`/title/movie/${hero.id}`} className="btn-gold"><Info size={16} />View Details</Link>
              <WatchButton m={norm(hero, 'movie')} className="btn-ghost" />
            </div>
          </div>
        </section>
      )}
      <Row title="Trending This Week" load={tmdb.trending} />
      <Row title="Popular Movies" load={tmdb.popular} />
      <Row title="Hidden Gems" load={() => tmdb.gems()} />
      <Row title="Top Rated Movies" load={tmdb.topRated} />
      <Row title="Upcoming Releases" load={tmdb.upcoming} />
      <Row title="Popular TV Shows" load={tmdb.popularTv} media="tv" />
      <Row title="Continue Exploring: In Theatres Now" load={tmdb.nowPlaying} />
      {seed ? <Row key={seed.id} title={`Because you saved ${seed.title}`} load={() => tmdb.recommendations(seed.media, seed.id)} media={seed.media} />
        : <section className="mt-10"><h2 className="mb-4 text-xl font-semibold">Recommended for you</h2>
          <Empty icon={Sparkles} title="Your picks start here" text={user ? 'Add a title to your watchlist and we will recommend similar ones.' : 'Sign up and save a few titles to get personal recommendations.'} to={user ? '/explore' : '/signup'} cta={user ? 'Explore titles' : 'Create account'} /></section>}
    </div>
  )
}
