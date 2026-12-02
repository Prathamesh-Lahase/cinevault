import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Loader2, Sparkles } from 'lucide-react'
import { aiSearch } from '../services/ai'
import { useApp } from '../context/AppContext'
import MovieCard from '../components/MovieCard'
import { Empty, Grid, SkeletonCard } from '../components/ui'

const EXAMPLES = ['A man steals secrets by entering people’s dreams', 'Hindi movie where three friends go on a road trip to Spain', 'Animated film about a clownfish searching for his lost son', 'Korean series where poor people play deadly children’s games']

export default function AiSearch() {
  const { user, ready } = useApp()
  const [q, setQ] = useState('')
  const [res, setRes] = useState(null)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')

  const run = async (text) => {
    const t = (text ?? q).trim()
    if (t.length < 8) { setErr('Add a bit more detail (at least 8 characters).'); return }
    setQ(t); setBusy(true); setErr(''); setRes(null)
    try { setRes(await aiSearch(t)) } catch (e) { setErr(e.message || 'Something went wrong. Try again.') } finally { setBusy(false) }
  }

  if (!ready) return null
  if (!user) return <Empty icon={Sparkles} title="Log in to use AI search" text="Describe a movie you half remember and we will find it." to="/login" cta="Log in" />
  if (!user.emailVerified) return <Empty icon={Sparkles} title="Verify your email first" text="AI search is for verified accounts." to="/verify-email" cta="Verify email" />

  return (
    <div>
      <h1 className="flex items-center gap-2 text-3xl font-bold tracking-tight"><Sparkles className="text-gold" />Find by description</h1>
      <p className="mt-1 text-sm text-mute">Can’t remember the name? Describe the story, a scene, the actors or the language. English, Hindi or Hinglish all work.</p>
      <form onSubmit={(e) => { e.preventDefault(); run() }} className="mt-5">
        <textarea value={q} onChange={(e) => setQ(e.target.value)} maxLength={300} rows={3} placeholder="Describe the movie or show: plot, a scene, actors, language..." aria-label="Describe the movie" className="input resize-none" />
        <div className="mt-2 flex items-center justify-between gap-3"><span className="text-xs text-mute">{q.length}/300</span><button disabled={busy} className="btn-gold">{busy ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}Find my movie</button></div>
      </form>
      {!res && !busy && <div className="mt-4 flex flex-wrap gap-2">{EXAMPLES.map((x) => <button key={x} onClick={() => run(x)} className="rounded-full border border-white/15 px-3 py-1.5 text-left text-xs text-mute hover:border-gold hover:text-gold">{x}</button>)}</div>}
      {err && <p role="alert" className="mt-4 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">{err}</p>}
      <div className="mt-8">
        {busy && <Grid>{Array.from({ length: 5 }, (_, i) => <SkeletonCard key={i} />)}</Grid>}
        {res && (res.length ? (
          <><p className="mb-4 text-sm text-mute">Best matches, most likely first. Every title is checked against TMDB.</p>
            <Grid>{res.map((m) => <div key={`${m.media}-${m.id}`} className="min-w-0"><MovieCard m={m} />{m.reason && <p className="mt-1 text-xs text-mute">{m.reason}</p>}</div>)}</Grid></>
        ) : <Empty icon={Sparkles} title="No match found" text="Try adding more detail: actors, language, year, or a memorable scene." />)}
      </div>
      <p className="mt-10 text-xs text-mute">AI can be wrong, so check the details. Prefer a normal search? <Link to="/explore" className="text-gold hover:underline">Go to Explore</Link>.</p>
    </div>
  )
}
