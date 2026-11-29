import { Link, useParams } from 'react-router-dom'
import { Clock, Star } from 'lucide-react'
import { tmdb } from '../services/tmdb'
import { useFetch } from '../hooks/useFetch'
import MovieCard from '../components/MovieCard'
import WatchButton from '../components/WatchButton'
import WhereToWatch from '../components/WhereToWatch'
import { ErrorBox, Poster } from '../components/ui'
import { img, norm } from '../utils'

export default function Details() {
  const { media, id } = useParams()
  const type = media === 'tv' ? 'tv' : 'movie'
  const { data: d, loading, error } = useFetch(() => tmdb.details(type, id), [type, id])
  if (error) return <div className="pt-4"><ErrorBox error={error} /></div>
  if (loading || !d) return <div className="shimmer h-[70vh] rounded-3xl" />
  const m = norm(d, type)
  const trailer = d.videos?.results?.find((v) => v.site === 'YouTube' && v.type === 'Trailer' && v.official) || d.videos?.results?.find((v) => v.site === 'YouTube' && v.type === 'Trailer')
  const mins = d.runtime || d.episode_run_time?.[0]
  const date = d.release_date || d.first_air_date
  const cast = d.credits?.cast?.slice(0, 12) || []
  const similar = d.similar?.results?.slice(0, 12) || []
  return (
    <div>
      <section className="relative -mx-4 overflow-hidden rounded-3xl sm:mx-0">
        {d.backdrop_path && <img src={img(d.backdrop_path, 'w1280')} alt="" className="absolute inset-0 h-full w-full object-cover opacity-40" />}
        <div className="absolute inset-0 bg-gradient-to-t from-bg via-bg/70 to-bg/30" />
        <div className="relative flex flex-col gap-8 p-6 pt-16 sm:p-10 sm:pt-24 md:flex-row">
          <Poster path={d.poster_path} alt={m.title} size="w500" className="mx-auto aspect-[2/3] w-56 shrink-0 rounded-2xl shadow-2xl ring-1 ring-white/10 md:mx-0 md:w-72 md:self-start" />
          <div className="min-w-0">
            <h1 className="break-words text-3xl font-extrabold tracking-tight sm:text-5xl">{m.title}</h1>
            {d.tagline && <p className="mt-2 italic text-mute">{d.tagline}</p>}
            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-mute">
              <span className="flex items-center gap-1 font-semibold text-gold"><Star size={15} fill="currentColor" />{d.vote_average ? d.vote_average.toFixed(1) : 'NR'}<span className="font-normal">({d.vote_count} votes)</span></span>
              {date && <span>{new Date(date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</span>}
              {mins > 0 && <span className="flex items-center gap-1"><Clock size={14} />{Math.floor(mins / 60) ? `${Math.floor(mins / 60)}h ` : ''}{mins % 60}m</span>}
            </div>
            <div className="mt-4 flex flex-wrap gap-2">{d.genres?.map((g) => <Link key={g.id} to="/explore" className="rounded-full border border-white/15 px-3 py-1 text-xs text-zinc-300 hover:border-gold hover:text-gold">{g.name}</Link>)}</div>
            <h2 className="mt-6 text-lg font-semibold">Overview</h2>
            <p className="mt-1 max-w-3xl text-zinc-300">{d.overview || 'No overview available.'}</p>
            {d.production_companies?.length > 0 && <p className="mt-4 text-sm text-mute"><span className="text-white">Production: </span>{d.production_companies.map((c) => c.name).join(', ')}</p>}
            <div className="mt-6 flex flex-wrap gap-3"><WatchButton m={m} />{type === 'movie' && <Link to={`/compare?a=${id}`} className="btn-ghost">Compare</Link>}</div>
          </div>
        </div>
      </section>
      <WhereToWatch type={type} id={id} />
      {trailer && <section className="mt-10"><h2 className="mb-4 text-xl font-semibold">Official Trailer</h2><div className="aspect-video max-w-4xl overflow-hidden rounded-2xl ring-1 ring-white/10"><iframe title={`${m.title} trailer`} src={`https://www.youtube-nocookie.com/embed/${trailer.key}`} allow="accelerometer; encrypted-media; picture-in-picture" allowFullScreen loading="lazy" className="h-full w-full" /></div></section>}
      {cast.length > 0 && <section className="mt-10"><h2 className="mb-4 text-xl font-semibold">Cast</h2>
        <div className="no-scrollbar -mx-1 flex gap-4 overflow-x-auto p-1 pb-3">{cast.map((c) => <Link key={c.id} to={`/person/${c.id}`} className="group w-28 shrink-0"><Poster path={c.profile_path} alt={c.name} size="w185" className="aspect-[2/3] w-full rounded-xl ring-gold transition group-hover:ring-2" /><p className="mt-2 truncate text-sm font-medium group-hover:text-gold">{c.name}</p><p className="truncate text-xs text-mute">{c.character}</p></Link>)}</div></section>}
      {similar.length > 0 && <section className="mt-10"><h2 className="mb-4 text-xl font-semibold">Similar {type === 'tv' ? 'Shows' : 'Movies'}</h2>
        <div className="no-scrollbar -mx-4 flex gap-4 overflow-x-auto px-4 pb-4 pt-2">{similar.map((s) => <div key={s.id} className="w-36 shrink-0 sm:w-44"><MovieCard m={norm(s, type)} /></div>)}</div></section>}
    </div>
  )
}
