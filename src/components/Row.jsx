import { useFetch } from '../hooks/useFetch'
import MovieCard from './MovieCard'
import { ErrorBox, SkeletonCard } from './ui'
import { norm } from '../utils'

export default function Row({ title, load, media = 'movie' }) {
  const { data, loading, error } = useFetch(load, [])
  return (
    <section className="mt-10">
      <h2 className="mb-4 text-xl font-semibold tracking-tight">{title}</h2>
      {error ? <ErrorBox error={error} /> : (
        <div className="no-scrollbar -mx-4 flex snap-x gap-4 overflow-x-auto scroll-px-4 px-4 pb-4 pt-2">
          {loading ? Array.from({ length: 8 }, (_, i) => <div key={i} className="w-36 shrink-0 sm:w-44"><SkeletonCard /></div>)
            : data.results.slice(0, 20).map((m) => <div key={m.id} className="w-36 shrink-0 snap-start sm:w-44"><MovieCard m={norm(m, media)} /></div>)}
        </div>
      )}
    </section>
  )
}
