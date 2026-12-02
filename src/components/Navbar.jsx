import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { ChevronDown, Clapperboard, Menu, Search, User, X } from 'lucide-react'
import { useApp } from '../context/AppContext'

const main = [['/', 'Home'], ['/explore', 'Explore'], ['/watchlist', 'My Watchlist'], ['/mood', 'Mood Finder'], ['/roulette', 'Roulette'], ['/profile', 'Profile']]
const more = [['/daily', 'Daily Challenge'], ['/quiz', 'Guess the Movie'], ['/gems', 'Hidden Gems'], ['/compare', 'Compare Movies'], ['/ai', 'AI Search']]

export default function Navbar() {
  const { user } = useApp()
  const nav = useNavigate()
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)
  const [menu, setMenu] = useState(false)
  const [search, setSearch] = useState(false)
  const [q, setQ] = useState('')
  const [scrolled, setScrolled] = useState(false)
  const box = useRef(null)
  useEffect(() => {
    const f = () => setScrolled(window.scrollY > 20)
    f(); window.addEventListener('scroll', f, { passive: true })
    return () => window.removeEventListener('scroll', f)
  }, [])
  useEffect(() => { setMenu(false) }, [pathname])
  useEffect(() => {
    const f = (e) => { if (box.current && !box.current.contains(e.target)) setMenu(false) }
    document.addEventListener('mousedown', f)
    return () => document.removeEventListener('mousedown', f)
  }, [])
  const submit = (e) => {
    e.preventDefault()
    if (q.trim()) { nav(`/explore?q=${encodeURIComponent(q.trim())}`); setSearch(false); setOpen(false) }
  }
  const cls = ({ isActive }) => `text-sm font-medium transition hover:text-gold ${isActive ? 'text-gold' : 'text-mute'}`
  const moreActive = more.some(([to]) => pathname.startsWith(to))
  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition ${scrolled || open ? 'glass !border-x-0 !border-t-0 bg-bg/80' : ''}`}>
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-6 px-4">
        <Link to="/" className="flex items-center gap-2 text-lg font-extrabold tracking-tight"><Clapperboard className="text-gold" />CineVault</Link>
        <nav className="hidden flex-1 items-center gap-6 xl:flex">
          {main.map(([to, t]) => <NavLink key={to} to={to} end={to === '/'} className={cls}>{t}</NavLink>)}
          <div ref={box} className="relative">
            <button onClick={() => setMenu(!menu)} aria-expanded={menu} className={`flex items-center gap-1 text-sm font-medium transition hover:text-gold ${moreActive || menu ? 'text-gold' : 'text-mute'}`}>More<ChevronDown size={14} className={`transition ${menu ? 'rotate-180' : ''}`} /></button>
            {menu && <div className="glass absolute left-0 top-full mt-3 w-48 rounded-xl bg-bg p-2 shadow-xl">{more.map(([to, t]) => <NavLink key={to} to={to} className={({ isActive }) => `block rounded-lg px-3 py-2 text-sm transition hover:bg-white/10 ${isActive ? 'text-gold' : 'text-zinc-300'}`}>{t}</NavLink>)}</div>}
          </div>
        </nav>
        <div className="ml-auto flex items-center gap-2">
          {search ? (
            <form onSubmit={submit} className="absolute inset-x-0 top-0 z-10 flex h-16 items-center gap-2 bg-bg px-4 sm:static sm:h-auto sm:bg-transparent sm:px-0">
              <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search titles" aria-label="Search titles" className="input flex-1 sm:!w-60 sm:flex-none" />
              <button type="button" onClick={() => setSearch(false)} aria-label="Close search" className="p-2 text-mute hover:text-white"><X size={18} /></button>
            </form>
          ) : <button onClick={() => setSearch(true)} aria-label="Search" className="p-2 text-mute hover:text-gold"><Search size={20} /></button>}
          {user ? <Link to="/profile" className="btn-ghost hidden !py-2 sm:inline-flex"><User size={16} />{user.name}</Link> : <Link to="/login" className="btn-gold !py-2">Log in</Link>}
          <button onClick={() => setOpen(!open)} aria-label="Menu" className="p-2 xl:hidden">{open ? <X /> : <Menu />}</button>
        </div>
      </div>
      {open && <nav className="flex flex-col gap-4 px-4 pb-5 xl:hidden">{[...main, ...more].map(([to, t]) => <NavLink key={to} to={to} end={to === '/'} onClick={() => setOpen(false)} className={cls}>{t}</NavLink>)}</nav>}
    </header>
  )
}
