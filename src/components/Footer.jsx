import { Link } from 'react-router-dom'
import { ArrowUp, Clapperboard } from 'lucide-react'

const COLUMNS = [
  { title: 'Discover', links: [['/', 'Home'], ['/explore', 'Explore'], ['/mood', 'Mood Finder'], ['/roulette', 'Movie Roulette'], ['/quiz', 'Guess the Movie'], ['/daily', 'Daily Challenge'], ['/gems', 'Hidden Gems'], ['/compare', 'Compare Movies'], ['/ai', 'AI Search']] },
  { title: 'Your Space', links: [['/watchlist', 'My Watchlist'], ['/profile', 'Profile & Stats'], ['/wrapped', 'CineWrapped']] },
  { title: 'Account', links: [['/login', 'Log in'], ['/signup', 'Create account']] }
]

export default function Footer() {
  return (
    <footer className="mt-10 border-t border-white/10 bg-surface/60">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 md:grid-cols-[1.6fr_repeat(3,1fr)]">
        <div>
          <Link to="/" className="flex items-center gap-2 text-lg font-extrabold tracking-tight"><Clapperboard className="text-gold" />CineVault</Link>
          <p className="mt-3 text-sm font-medium text-gold">Your Cinema. Your Collection. Your Universe.</p>
          <p className="mt-3 max-w-xs text-sm text-mute">Discover what to watch, track what you have seen and build collections you will actually come back to.</p>
        </div>
        {COLUMNS.map((c) => (
          <nav key={c.title} aria-label={c.title}>
            <h2 className="text-sm font-semibold">{c.title}</h2>
            <ul className="mt-4 space-y-2.5">{c.links.map(([to, label]) => (
              <li key={to}><Link to={to} className="text-sm text-mute transition hover:text-gold">{label}</Link></li>
            ))}</ul>
          </nav>
        ))}
      </div>
      <div className="border-t border-white/5">
        <div className="mx-auto flex max-w-7xl flex-col items-center gap-3 px-4 py-6 text-xs text-mute md:flex-row md:justify-between">
          <p>© {new Date().getFullYear()} CineVault. All rights reserved.</p>
          <p className="text-center">Built with React, Firebase and TMDB. This product uses the TMDB API but is not endorsed or certified by TMDB.</p>
          <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="flex items-center gap-1 rounded-full border border-white/15 px-3 py-1.5 transition hover:border-gold hover:text-gold"><ArrowUp size={12} />Back to top</button>
        </div>
      </div>
    </footer>
  )
}
