import { useEffect, useRef } from 'react'
import { dayKey } from '../hooks/useWatchStats'

const WEEKS = 53
const LV = ['bg-white/[0.06]', 'bg-gold/30', 'bg-gold/55', 'bg-gold/80', 'bg-gold']

export default function ActivityHeatmap({ counts }) {
  const box = useRef(null)
  useEffect(() => { if (box.current) box.current.scrollLeft = box.current.scrollWidth }, [])

  const today = new Date(); today.setHours(0, 0, 0, 0)
  const start = new Date(today); start.setDate(today.getDate() - today.getDay() - (WEEKS - 1) * 7)
  const cols = [], labels = []
  let lastMonth = -1, lastLabel = -9
  for (let w = 0; w < WEEKS; w++) {
    const col = []
    for (let d = 0; d < 7; d++) { const dt = new Date(start); dt.setDate(start.getDate() + w * 7 + d); col.push(dt > today ? null : dt) }
    cols.push(col)
    const first = col.find(Boolean)
    let label = ''
    if (first && first.getMonth() !== lastMonth) {
      lastMonth = first.getMonth()
      if (w - lastLabel >= 3) { label = first.toLocaleString('en-US', { month: 'short' }); lastLabel = w }
    }
    labels.push(label)
  }
  return (
    <div>
      <div ref={box} className="no-scrollbar overflow-x-auto pb-2" role="img" aria-label="Watch activity for the last year">
        <div className="inline-flex flex-col gap-1">
          <div className="flex h-3 gap-[3px] text-[10px] text-mute">{labels.map((l, i) => <span key={i} className="w-[11px] shrink-0 whitespace-nowrap">{l}</span>)}</div>
          <div className="flex gap-[3px]">
            {cols.map((col, w) => (
              <div key={w} className="flex flex-col gap-[3px]">
                {col.map((dt, d) => {
                  if (!dt) return <div key={d} className="h-[11px] w-[11px]" />
                  const n = counts.get(dayKey(dt)) || 0
                  return <div key={d} title={`${n} ${n === 1 ? 'title' : 'titles'} on ${dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`} className={`h-[11px] w-[11px] rounded-[3px] ${LV[Math.min(n, 4)]}`} />
                })}
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="mt-2 flex items-center justify-end gap-1.5 text-[10px] text-mute">Less{LV.map((c) => <span key={c} className={`h-[11px] w-[11px] rounded-[3px] ${c}`} />)}More</div>
    </div>
  )
}
