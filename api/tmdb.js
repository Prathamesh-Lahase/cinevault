// Serverless proxy: the TMDB key lives only on the server and is never sent to the browser.
const ALLOWED = /^\/(trending\/movie\/week|movie\/(popular|top_rated|upcoming|now_playing)|tv\/popular|genre\/(movie|tv)\/list|discover\/(movie|tv)|search\/(movie|tv)|(movie|tv|person)\/\d+(\/(recommendations|watch\/providers))?)$/

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' })
  const key = process.env.TMDB_API_KEY || process.env.VITE_TMDB_API_KEY
  if (!key) return res.status(500).json({ error: 'MISSING_KEY' })
  const { path, ...rest } = req.query
  if (typeof path !== 'string' || !ALLOWED.test(path)) return res.status(400).json({ error: 'Path not allowed' })
  const url = new URL('https://api.themoviedb.org/3' + path)
  for (const [k, v] of Object.entries(rest)) if (k !== 'api_key' && typeof v === 'string') url.searchParams.set(k, v)
  url.searchParams.set('api_key', key)
  try {
    const r = await fetch(url)
    const body = await r.json()
    res.setHeader('Cache-Control', r.ok ? 's-maxage=300, stale-while-revalidate=600' : 'no-store')
    return res.status(r.status).json(body)
  } catch {
    return res.status(502).json({ error: 'Upstream request failed' })
  }
}
