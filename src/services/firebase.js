import { initializeApp } from 'firebase/app'
import { getAuth, GoogleAuthProvider, signInWithPopup, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, onAuthStateChanged, updateProfile, sendPasswordResetEmail, sendEmailVerification, deleteUser, reauthenticateWithCredential, reauthenticateWithPopup, EmailAuthProvider } from 'firebase/auth'
import { getFirestore, doc, getDoc, setDoc, deleteDoc } from 'firebase/firestore'

const env = import.meta.env
const config = {
  apiKey: env.VITE_FIREBASE_API_KEY,
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: env.VITE_FIREBASE_APP_ID
}

const pub = ({ id, media, title, year, rating, poster, genre_ids, watched, myRating, collection }) => ({ id, media, title: title || '', year: year || '', rating: rating || 0, poster: poster || null, genre_ids: genre_ids || [], watched: !!watched, myRating: myRating ?? null, collection: collection ?? null })

let fb = null
if (config.apiKey && config.projectId && config.appId) {
  try {
    const app = initializeApp(config)
    const auth = getAuth(app)
    const db = getFirestore(app)
    fb = {
      onAuth: (cb) => onAuthStateChanged(auth, cb, () => cb(null)),
      signUp: async (name, email, pw) => {
        const { user } = await createUserWithEmailAndPassword(auth, email, pw)
        if (name) await updateProfile(user, { displayName: name })
        await sendEmailVerification(user).catch(() => {})
      },
      signIn: (email, pw) => signInWithEmailAndPassword(auth, email, pw),
      reset: (email) => sendPasswordResetEmail(auth, email),
      google: () => signInWithPopup(auth, new GoogleAuthProvider()),
      getShared: async (uid) => {
        const snap = await getDoc(doc(db, 'shared', uid))
        return snap.exists() ? snap.data() : null
      },
      saveShared: (uid, name, data) => setDoc(doc(db, 'shared', uid), { name, items: data.items.map(pub), collections: data.collections, updatedAt: Date.now() }),
      removeShared: (uid) => deleteDoc(doc(db, 'shared', uid)),
      getIdToken: async () => auth.currentUser?.getIdToken(),
      resendVerification: () => sendEmailVerification(auth.currentUser),
      refresh: async () => {
        const u = auth.currentUser
        if (!u) return null
        await u.reload()
        await u.getIdToken(true)
        return u
      },
      remove: async (pw) => {
        const u = auth.currentUser
        if (!u) throw new Error('You are not logged in.')
        if (u.providerData.some((p) => p.providerId === 'password')) await reauthenticateWithCredential(u, EmailAuthProvider.credential(u.email, pw))
        else await reauthenticateWithPopup(u, new GoogleAuthProvider())
        await deleteDoc(doc(db, 'shared', u.uid)).catch(() => {})
        await deleteDoc(doc(db, 'users', u.uid))
        await deleteUser(u)
      },
      signOut: () => signOut(auth),
      load: async (uid) => {
        const snap = await getDoc(doc(db, 'users', uid))
        return snap.exists() ? snap.data() : null
      },
      save: (uid, data) => setDoc(doc(db, 'users', uid), data)
    }
  } catch (e) {
    console.warn('Firebase failed to initialise, using demo mode.', e)
  }
}
export { fb }
