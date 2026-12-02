# CineVault

**Your Cinema. Your Collection. Your Universe.**

[![CI](https://github.com/Prathamesh-Lahase/cinevault/actions/workflows/ci.yml/badge.svg)](https://github.com/Prathamesh-Lahase/cinevault/actions/workflows/ci.yml)

A movie and TV discovery app with a personal watchlist, built with React, Firebase and the TMDB API.

**Live demo:** https://cinevault-psi-eight.vercel.app

## Features

**Discover**
- Home with trending, popular, top rated, upcoming and popular TV rows, plus a hero for the week's top movie
- Explore with title search, movies and TV, genre, year and sort filters, and "load more"
- Movie and TV details: cast, official trailer, similar titles and **Where to Watch** (streaming, rent and buy, by region)
- Actor pages with biography and filmography
- **AI search**: describe a movie or show you half remember (English, Hindi or Hinglish) and get matches, each one verified on TMDB
- Mood Finder, Movie Roulette, **Hidden Gems** (highly rated, less-seen titles) and **Compare Movies**

**Your collection**
- Watchlist with Want to Watch and Watched, your own ratings, custom collections and search
- **Public share link** for your watchlist (off by default, turn it off any time)
- Profile with genre chart, watch time, monthly hours chart, activity heatmap and **achievement badges**
- **CineWrapped**: a yearly recap with a downloadable share card

**Games**
- Guess the Movie quiz (blurred posters, score and streak)
- **Daily Challenge**: one movie a day, five tries, clues unlock after each wrong guess, with a shareable result

**Accounts**
- Email and Google sign-in, email verification, password reset, and account deletion
- Persistent sessions and protected pages

**Polish**
- Responsive from small phones to desktop, skeleton loading, empty and error states, toast messages, theatre-curtain intro animation

## Tech stack

| Area | Tools |
|---|---|
| Frontend | React 18, Vite, Tailwind CSS, React Router, Recharts, Lucide |
| Auth and data | Firebase Authentication, Cloud Firestore |
| Movie data | TMDB API through a serverless proxy |
| AI search | Google Gemini, called only from a serverless function |
| Hosting | Vercel (static site and serverless function) |
| CI | GitHub Actions (install, syntax check, build) |

## Architecture

```
Browser (React)
   |-- /api/tmdb  --> Vercel serverless function --> TMDB API
   |                  (TMDB key stays on the server, only allowed paths, 5 minute cache)
   |-- /api/ai-search --> Vercel serverless function --> Gemini, then TMDB to verify every title
   |                      (login token checked, rate limited, Gemini key stays on the server)
   |-- Firebase Auth  (sign-in, verification, reset, delete)
   '-- Firestore
         users/{uid}    private watchlist and collections (owner only)
         shared/{uid}   optional public copy, readable by link, never listable
```

- **The TMDB key never reaches the browser.** `api/tmdb.js` accepts only a fixed list of TMDB paths and caches responses.
- **AI search never trusts the model.** Gemini only suggests titles. The server looks every one up on TMDB and returns only real matches, so a made-up movie cannot appear. Only signed-in users with a verified email can use it.
- **Firestore rules** (`firestore.rules`) limit each user to their own document, require a verified email to write, and cap document shape and size.
- Without Firebase variables the app runs in **demo mode** (data in localStorage only, clearly labelled in the UI).

## Getting started

Requirements: Node.js 20 or newer.

```bash
git clone https://github.com/Prathamesh-Lahase/cinevault.git
cd cinevault
npm install
cp .env.example .env      # on Windows: copy .env.example .env
npm run dev               # http://localhost:5173
```

Other scripts: `npm test` (run the tests), `npm run build` (production build) and `npm run preview`.

### Environment variables

| Variable | Required | Notes |
|---|---|---|
| `TMDB_API_KEY` | Yes | TMDB **API Key (v3)** from https://www.themoviedb.org/settings/api. Server only. |
| `GEMINI_API_KEY` | No | Google AI Studio key for AI search (https://aistudio.google.com/apikey). Server only. Without it the rest of the app works and AI search shows a setup message. |
| `GEMINI_MODEL` | No | Overrides the default Gemini model (`gemini-3.5-flash-lite`). |
| `VITE_FIREBASE_API_KEY` | No | Firebase web app config. Leave all Firebase values empty for demo mode. |
| `VITE_FIREBASE_AUTH_DOMAIN` | No | |
| `VITE_FIREBASE_PROJECT_ID` | No | |
| `VITE_FIREBASE_STORAGE_BUCKET` | No | |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | No | |
| `VITE_FIREBASE_APP_ID` | No | |

Never commit `.env`. It is already in `.gitignore`.

### Firebase setup

1. Create a Firebase project and add a Web app. Copy its config into `.env`.
2. Authentication > Sign-in method: enable **Email/Password** and **Google**.
3. Create a **Firestore** database and publish the rules from [`firestore.rules`](./firestore.rules).
4. For a deployed site, add your domain under Authentication > Settings > Authorized domains.

## Deploying to Vercel

```bash
npm i -g vercel
vercel          # first deploy
```

Add `TMDB_API_KEY`, `GEMINI_API_KEY` (for AI search) and the `VITE_FIREBASE_*` variables in Project > Settings > Environment Variables, then run `vercel --prod`. `vercel.json` already routes every page to the app while leaving `/api/*` to the serverless function.

## Project structure

```
api/tmdb.js          serverless TMDB proxy
api/ai-search.js     serverless AI search (Gemini + TMDB verification)
tests/               Vitest tests (proxy, AI search, helpers)
firestore.rules      Firestore security rules
src/
  components/        reusable UI (cards, navbar, footer, modals, heatmap, badges)
  pages/             one file per screen
  context/           app state (auth, watchlist, sharing) and toasts
  services/          TMDB client and Firebase wrapper
  hooks/             data fetching and watch statistics
  utils/             shared helpers
```

## Known limits

- The watchlist is stored in one Firestore document per user, which has a 1 MiB limit. That is plenty for normal use, but a huge list would need per-title documents.
- Firestore rules cannot check each item inside a list, only the document's shape and size.
- AI search can be wrong or miss a title. Its rate limit (6 a minute, 40 a day per user) is best-effort, because each serverless instance counts separately, so also set a quota on the Gemini key.
- The heatmap uses the date a title was marked as watched, not the date it was actually watched.
- Daily Challenge streaks are stored in the browser, so they are per device.

## Credits

This product uses the TMDB API but is not endorsed or certified by TMDB. Streaming availability data is provided by JustWatch.
