import { useEffect, useMemo } from 'react'
import { useApp } from '../context/AppContext'
import { tmdb } from '../services/tmdb'

// TV time = all episodes x average episode length (we assume a show marked watched was finished).
const minutesOf = (type, d) => (type === 'tv' ? (d.number_of_episodes || 0) * (d.episode_run_time?.[0] || d.last_episode_to_air?.runtime || 40) : d.runtime || 0)
export const dayKey = (t) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` }
export const fmtTime = (min) => `${Math.floor(min / 60)}h ${min % 60}m`

const tried = new Set() // shared by every component using this hook, so runtimes are fetched once

export function useWatchStats() {
  const { items, setRuntime } = useApp()
  const watched = useMemo(() => items.filter((i) => i.watched), [items])

  // Older titles have no runtime saved yet: fetch it once and store it on the item.
  useEffect(() => {
    watched.filter((i) => i.runtime == null && !tried.has(`${i.media}-${i.id}`)).slice(0, 40).forEach((i) => {
      tried.add(`${i.media}-${i.id}`)
      tmdb.basic(i.media, i.id).then((d) => setRuntime(i, minutesOf(i.media, d))).catch(() => {})
    })
  }, [watched, setRuntime])

  return useMemo(() => {
    const counts = new Map(), months = new Map()
    watched.forEach((i) => {
      const t = i.watchedAt || i.addedAt || Date.now(), d = new Date(t), k = dayKey(t), mk = `${d.getFullYear()}-${d.getMonth()}`
      counts.set(k, (counts.get(k) || 0) + 1)
      months.set(mk, (months.get(mk) || 0) + (i.runtime || 0))
    })
    const now = new Date(), series = []
    for (let n = 11; n >= 0; n--) {
      const d = new Date(now.getFullYear(), now.getMonth() - n, 1)
      series.push({ month: d.toLocaleString('en-US', { month: 'short' }), full: d.toLocaleString('en-US', { month: 'long', year: 'numeric' }), hours: Math.round((months.get(`${d.getFullYear()}-${d.getMonth()}`) || 0) / 6) / 10 })
    }
    const best = series.reduce((b, m) => (m.hours > (b?.hours || 0) ? m : b), null)
    let longest = 0, run = 0, prev = null
    ;[...counts.keys()].sort().forEach((k) => {
      const t = new Date(`${k}T00:00:00`)
      run = prev && Math.round((t - prev) / 864e5) === 1 ? run + 1 : 1
      longest = Math.max(longest, run); prev = t
    })
    return {
      minutes: watched.reduce((a, i) => a + (i.runtime || 0), 0),
      pending: watched.filter((i) => i.runtime == null).length,
      counts, series, longest,
      busiest: best && best.hours > 0 ? best.full : null,
      movies: watched.filter((i) => i.media !== 'tv').length,
      shows: watched.filter((i) => i.media === 'tv').length
    }
  }, [watched])
}
