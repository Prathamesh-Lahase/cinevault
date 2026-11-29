# CineVault
Your Cinema. Your Collection. Your Universe.

React + Vite + Tailwind + Firebase + TMDB. Discover movies and TV, build a watchlist, find a movie by mood or roulette, and see your stats.

## Setup
```bash
npm install
cp .env.example .env     # then fill in the values
npm run dev              # http://localhost:5173
npm run build            # production build into dist/
```

## Environment variables
| Variable | Required | Where to get it |
|---|---|---|
| `VITE_TMDB_API_KEY` | Yes | themoviedb.org > Settings > API (v3 key) |
| `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID` | Optional | Firebase console > Project settings > Your apps (Web) |

Without Firebase variables the app runs in **demo mode**: accounts and watchlists are stored in this browser's localStorage only, no password is checked, and nothing syncs. A banner says so. Without a TMDB key the app shows a clear error; it never shows fake movie data.

## Firebase setup
1. Create a project, add a Web app, copy the config into `.env`.
2. Authentication > Sign-in method: enable Email/Password and Google.
3. Create a Firestore database and use these rules (each user can only touch their own document):
```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{uid} { allow read, write: if request.auth != null && request.auth.uid == uid; }
  }
}
```
4. For deployed sites, add your Vercel domain under Authentication > Settings > Authorized domains.

## Deploy to Vercel
```bash
npm i -g vercel
vercel          # first deploy, then add each VITE_* variable in Project > Settings > Environment Variables
vercel --prod
```
`vercel.json` already rewrites all routes to `index.html` for client-side routing.
