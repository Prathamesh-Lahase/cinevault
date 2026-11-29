import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { CalendarDays, Clock, Flame, Film } from 'lucide-react'
import { fmtTime, useWatchStats } from '../hooks/useWatchStats'
import ActivityHeatmap from './ActivityHeatmap'

export default function WatchStats() {
  const s = useWatchStats()
  const days = s.minutes / 60 / 24
  const cards = [
    [Clock, 'Watch time', s.minutes ? fmtTime(s.minutes) : s.pending ? 'Calculating…' : '0h 0m', days >= 1 ? `about ${days.toFixed(1)} days` : s.pending && s.minutes ? 'still adding up…' : 'of movies and shows'],
    [CalendarDays, 'Busiest month', s.busiest || '–', 'last 12 months'],
    [Flame, 'Longest streak', `${s.longest} ${s.longest === 1 ? 'day' : 'days'}`, 'in a row'],
    [Film, 'Titles', `${s.movies + s.shows}`, `${s.movies} movies · ${s.shows} shows`]
  ]
  return (
    <section className="mt-8">
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {cards.map(([Icon, label, value, sub]) => (
          <div key={label} className="glass min-w-0 rounded-2xl p-5">
            <Icon size={20} className="text-gold" />
            <p className="mt-3 break-words text-xl font-bold sm:text-2xl">{value}</p>
            <p className="text-sm text-mute">{label}</p>
            <p className="mt-0.5 text-xs text-mute/80">{sub}</p>
          </div>
        ))}
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="glass min-w-0 rounded-2xl p-6">
          <h2 className="mb-4 font-semibold">Hours watched per month</h2>
          {s.minutes ? (
            <div className="h-56"><ResponsiveContainer><BarChart data={s.series}><CartesianGrid stroke="#ffffff10" vertical={false} /><XAxis dataKey="month" stroke="#A1A1AA" fontSize={11} /><YAxis stroke="#A1A1AA" width={34} fontSize={11} /><Tooltip cursor={{ fill: '#ffffff08' }} labelFormatter={(l, p) => p?.[0]?.payload?.full || l} contentStyle={{ background: '#181818', border: '1px solid #333', borderRadius: 8 }} /><Bar dataKey="hours" name="Hours" fill="#EAB308" radius={[6, 6, 0, 0]} /></BarChart></ResponsiveContainer></div>
          ) : <p className="py-14 text-center text-sm text-mute">{s.pending ? 'Calculating your watch time…' : 'Mark titles as watched to see your monthly watch time.'}</p>}
        </div>
        <div className="glass min-w-0 rounded-2xl p-6">
          <h2 className="mb-4 font-semibold">Activity</h2>
          <ActivityHeatmap counts={s.counts} />
          <p className="mt-3 text-xs text-mute">Each square is a day you marked something as watched. TV time counts all episodes of a finished show.</p>
        </div>
      </div>
    </section>
  )
}
