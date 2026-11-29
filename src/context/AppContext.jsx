import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { fb } from '../services/firebase'

const Ctx = createContext(null)
export const useApp = () => useContext(Ctx)
const EMPTY = { items: [], collections: [] }
const DEMO_USER = 'cinevault_demo_user'
const dataKey = (uid) => `cinevault_data_${uid}`
const same = (i, m) => i.id === m.id && i.media === m.media
const mapUser = (u) => ({
  uid: u.uid,
  email: u.email || '',
  name: u.displayName || (u.email || 'Movie fan').split('@')[0],
  emailVerified: u.emailVerified,
  hasPassword: u.providerData.some((p) => p.providerId === 'password')
})

export function AppProvider({ children }) {
  const [user, setUser] = useState(null)
  const [ready, setReady] = useState(false)
  const [data, setData] = useState(EMPTY)
  const [syncError, setSyncError] = useState(false)
  const [sharing, setSharedOn] = useState(false)
  const loaded = useRef(false)
  const deleting = useRef(false)
  const uid = user?.uid
  const name = user?.name

  useEffect(() => {
    if (fb) return fb.onAuth((u) => { setUser(u ? mapUser(u) : null); setReady(true) })
    try { const d = JSON.parse(localStorage.getItem(DEMO_USER)); setUser(d ? { ...d, emailVerified: true, hasPassword: false } : null) } catch { /* ignore */ }
    setReady(true)
  }, [])

  useEffect(() => {
    loaded.current = false
    deleting.current = false
    setSyncError(false)
    setSharedOn(false)
    if (!uid) { setData(EMPTY); return }
    let ok = true
    ;(async () => {
      try {
        const d = fb ? await fb.load(uid) : JSON.parse(localStorage.getItem(dataKey(uid)))
        if (!ok) return
        setData(d ? { items: d.items || [], collections: d.collections || [] } : EMPTY)
        loaded.current = true
        if (fb) fb.getShared(uid).then((s) => ok && setSharedOn(!!s)).catch(() => {})
      } catch (e) {
        console.warn(e)
        if (ok) setSyncError(true)
      }
    })()
    return () => { ok = false }
  }, [uid])

  useEffect(() => {
    if (!uid || !loaded.current) return
    const t = setTimeout(() => {
      if (deleting.current) return
      try {
        if (fb) {
          fb.save(uid, data).catch(() => setSyncError(true))
          if (sharing) fb.saveShared(uid, name, data).catch(() => setSyncError(true))
        } else localStorage.setItem(dataKey(uid), JSON.stringify(data))
      } catch { setSyncError(true) }
    }, 400)
    return () => clearTimeout(t)
  }, [data, uid, sharing, name])

  const demoLogin = (name, email) => {
    const u = { uid: 'demo-' + email.toLowerCase(), email, name: name || email.split('@')[0], demo: true }
    localStorage.setItem(DEMO_USER, JSON.stringify(u))
    setUser({ ...u, emailVerified: true, hasPassword: false })
  }

  const value = useMemo(() => {
    const patch = (m, p) => setData((d) => ({ ...d, items: d.items.map((i) => (same(i, m) ? { ...i, ...p } : i)) }))
    return {
      user, ready, items: data.items, collections: data.collections, syncError, sharing, isDemo: !fb,
      signUp: async (name, email, pw) => (fb ? fb.signUp(name, email, pw) : demoLogin(name, email)),
      signIn: async (email, pw) => (fb ? fb.signIn(email, pw) : demoLogin('', email)),
      google: async () => { if (!fb) throw new Error('Google sign-in needs Firebase to be configured. See the README.'); await fb.google() },
      resetPassword: async (email) => { if (!fb) throw new Error('Password reset needs Firebase to be configured.'); await fb.reset(email) },
      resendVerification: async () => { if (fb) await fb.resendVerification() },
      refreshUser: async () => { if (!fb) return; const u = await fb.refresh(); if (u) setUser(mapUser(u)) },
      toggleSharing: async (on) => {
        if (!fb) throw new Error('Sharing needs Firebase to be configured.')
        if (on) await fb.saveShared(uid, user.name, data)
        else await fb.removeShared(uid)
        setSharedOn(on)
      },
      deleteAccount: async (pw) => {
        deleting.current = true
        try {
          if (fb) await fb.remove(pw)
          else { localStorage.removeItem(dataKey(user.uid)); localStorage.removeItem(DEMO_USER); setUser(null) }
        } catch (e) { deleting.current = false; throw e }
      },
      logout: async () => { if (fb) await fb.signOut(); else { localStorage.removeItem(DEMO_USER); setUser(null) } },
      has: (m) => data.items.some((i) => same(i, m)),
      get: (id, media) => data.items.find((i) => i.id === id && i.media === media),
      add: (m) => setData((d) => (d.items.some((i) => same(i, m)) ? d : { ...d, items: [{ ...m, watched: false, myRating: null, collection: null, addedAt: Date.now() }, ...d.items] })),
      remove: (m) => setData((d) => ({ ...d, items: d.items.filter((i) => !same(i, m)) })),
      toggleWatched: (m) => patch(m, { watched: !m.watched, watchedAt: Date.now() }),
      rate: (m, r) => patch(m, { myRating: r }),
      setRuntime: (m, minutes) => patch(m, { runtime: minutes }),
      moveTo: (m, c) => patch(m, { collection: c || null }),
      addCollection: (name) => setData((d) => (name.trim() ? { ...d, collections: [...d.collections, { id: String(Date.now()), name: name.trim() }] } : d)),
      removeCollection: (id) => setData((d) => ({ collections: d.collections.filter((c) => c.id !== id), items: d.items.map((i) => (i.collection === id ? { ...i, collection: null } : i)) }))
    }
  }, [user, ready, data, syncError, sharing])

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}
