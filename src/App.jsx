import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import MainLayout from './layouts/MainLayout'
import { useApp } from './context/AppContext'
import Home from './pages/Home'
import Auth from './pages/Auth'

const Explore = lazy(() => import('./pages/Explore'))
const Details = lazy(() => import('./pages/Details'))
const Watchlist = lazy(() => import('./pages/Watchlist'))
const Mood = lazy(() => import('./pages/Mood'))
const Roulette = lazy(() => import('./pages/Roulette'))
const Profile = lazy(() => import('./pages/Profile'))
const VerifyEmail = lazy(() => import('./pages/VerifyEmail'))
const PublicWatchlist = lazy(() => import('./pages/PublicWatchlist'))
const Person = lazy(() => import('./pages/Person'))
const Daily = lazy(() => import('./pages/Daily'))
const Gems = lazy(() => import('./pages/Gems'))
const Compare = lazy(() => import('./pages/Compare'))
const AiSearch = lazy(() => import('./pages/AiSearch'))
const Quiz = lazy(() => import('./pages/Quiz'))
const Wrapped = lazy(() => import('./pages/Wrapped'))

function Protected({ children }) {
  const { user, ready } = useApp()
  const loc = useLocation()
  if (!ready) return null
  if (!user) return <Navigate to="/login" replace state={{ from: loc.pathname, msg: 'Log in to view this page.' }} />
  return user.emailVerified ? children : <Navigate to="/verify-email" replace />
}

export default function App() {
  return (
    <Suspense fallback={<div className="p-10 text-center text-mute">Loading…</div>}>
      <Routes>
        <Route element={<MainLayout />}>
          <Route index element={<Home />} />
          <Route path="explore" element={<Explore />} />
          <Route path="title/:media/:id" element={<Details />} />
          <Route path="mood" element={<Mood />} />
          <Route path="roulette" element={<Roulette />} />
          <Route path="u/:uid" element={<PublicWatchlist />} />
          <Route path="person/:id" element={<Person />} />
          <Route path="daily" element={<Daily />} />
          <Route path="gems" element={<Gems />} />
          <Route path="compare" element={<Compare />} />
          <Route path="ai" element={<AiSearch />} />
          <Route path="quiz" element={<Quiz />} />
          <Route path="wrapped" element={<Protected><Wrapped /></Protected>} />
          <Route path="watchlist" element={<Protected><Watchlist /></Protected>} />
          <Route path="profile" element={<Protected><Profile /></Protected>} />
          <Route path="verify-email" element={<VerifyEmail />} />
          <Route path="login" element={<Auth mode="login" />} />
          <Route path="signup" element={<Auth mode="signup" />} />
          <Route path="*" element={<div className="py-20 text-center"><h1 className="text-3xl font-bold">Page not found</h1><a href="/" className="btn-gold mt-6">Back to Home</a></div>} />
        </Route>
      </Routes>
    </Suspense>
  )
}
