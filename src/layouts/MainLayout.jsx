import Intro from '../components/Intro'
import Footer from '../components/Footer'
import { Outlet, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import Navbar from '../components/Navbar'
import { useApp } from '../context/AppContext'

export default function MainLayout() {
  const { pathname } = useLocation()
  const { isDemo, syncError } = useApp()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  const banner = isDemo || syncError
  return (
    <div className="relative min-h-screen overflow-x-clip">
      <div aria-hidden className="pointer-events-none fixed inset-0 -z-10">
        <div className="absolute -left-40 top-20 h-96 w-96 animate-drift rounded-full bg-gold/[0.06] blur-3xl" />
        <div className="absolute -right-40 bottom-10 h-96 w-96 animate-drift rounded-full bg-amber-700/[0.07] blur-3xl [animation-delay:-9s]" />
      </div>
      <Intro />
      <Navbar />
      {banner && (
        <div className="mt-16 bg-gold/10 px-4 py-2 text-center text-xs text-gold">
          {syncError ? 'Could not sync with Firebase. Changes may not be saved.' : 'Demo mode: accounts and watchlists are stored only in this browser (localStorage), not synced to Firebase.'}
        </div>
      )}
      <main className={`mx-auto max-w-7xl px-4 pb-16 ${banner ? 'pt-6' : 'pt-24'}`}><Outlet /></main>
      <Footer />
    </div>
  )
}
