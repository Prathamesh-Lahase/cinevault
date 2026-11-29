import { useState } from 'react'
import { useFetch } from '../hooks/useFetch'
import { tmdb } from '../services/tmdb'
import { img } from '../utils'

const REGIONS = { IN: 'India', US: 'United States', GB: 'United Kingdom', CA: 'Canada', AU: 'Australia' }
const GROUPS = [['flatrate', 'Stream'], ['rent', 'Rent'], ['buy', 'Buy']]

export default function WhereToWatch({ type, id }) {
  const [region, setRegion] = useState('IN')
  const { data, loading, error } = useFetch(() => tmdb.providers(type, id), [type, id])
  const r = data?.results?.[region]
  const has = r && GROUPS.some(([k]) => r[k]?.length)
  return (
    <section className="mt-10">
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <h2 className="text-xl font-semibold">Where to Watch</h2>
        <select aria-label="Region" value={region} onChange={(e) => setRegion(e.target.value)} className="input !w-auto !py-1.5 text-xs">{Object.entries(REGIONS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
      </div>
      {loading ? <div className="shimmer h-16 w-full max-w-md rounded-xl" /> : error ? <p className="text-sm text-mute">Streaming info is unavailable right now.</p>
        : !has ? <p className="text-sm text-mute">Not available to stream, rent or buy in {REGIONS[region]} right now.</p> : (
          <div className="space-y-4">
            {GROUPS.filter(([k]) => r[k]?.length).map(([k, l]) => (
              <div key={k}><p className="mb-2 text-xs uppercase tracking-wider text-mute">{l}</p>
                <div className="flex flex-wrap gap-3">{r[k].map((p) => <img key={p.provider_id} src={img(p.logo_path, 'w92')} alt={p.provider_name} title={p.provider_name} loading="lazy" className="h-12 w-12 rounded-xl ring-1 ring-white/10" />)}</div></div>
            ))}
            {r.link && <a href={r.link} target="_blank" rel="noopener noreferrer" className="inline-block text-sm text-gold hover:underline">See all options</a>}
          </div>
        )}
      <p className="mt-3 text-[11px] text-mute">Streaming availability data provided by JustWatch.</p>
    </section>
  )
}
