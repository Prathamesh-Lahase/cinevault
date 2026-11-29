import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import handler from '../api/tmdb.js'

// Calls the serverless handler with a fake request and response.
async function call(query, method = 'GET') {
  const out = { headers: {} }
  const res = {
    status(c) { out.status = c; return res },
    json(b) { out.body = b; return res },
    setHeader(k, v) { out.headers[k] = v }
  }
  await handler({ method, query }, res)
  return out
}
const upstream = (status = 200, body = { results: [] }) => vi.fn(async () => ({ ok: status < 400, status, json: async () => body }))

describe('TMDB proxy (api/tmdb.js)', () => {
  beforeEach(() => { vi.stubEnv('TMDB_API_KEY', 'secret-key') })
  afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals() })

  it('rejects anything except GET', async () => {
    expect((await call({ path: '/movie/popular' }, 'POST')).status).toBe(405)
  })

  it('reports a missing key instead of calling TMDB', async () => {
    vi.stubEnv('TMDB_API_KEY', ''); vi.stubEnv('VITE_TMDB_API_KEY', '')
    const f = upstream(); vi.stubGlobal('fetch', f)
    const r = await call({ path: '/movie/popular' })
    expect(r.status).toBe(500)
    expect(r.body).toEqual({ error: 'MISSING_KEY' })
    expect(f).not.toHaveBeenCalled()
  })

  it.each([
    '/trending/movie/week', '/movie/popular', '/movie/top_rated', '/movie/upcoming', '/movie/now_playing', '/tv/popular',
    '/genre/movie/list', '/genre/tv/list', '/discover/movie', '/discover/tv', '/search/movie', '/search/tv',
    '/movie/550', '/tv/1399', '/person/287', '/movie/550/recommendations', '/movie/550/watch/providers'
  ])('allows %s', async (path) => {
    vi.stubGlobal('fetch', upstream())
    expect((await call({ path })).status).toBe(200)
  })

  it.each([
    '/account/1', '/movie/abc', '/movie/550/credits', '/person/287/combined_credits', '/../etc/passwd', '/movie/popular/extra', '', 'movie/popular'
  ])('blocks %s', async (path) => {
    const f = upstream(); vi.stubGlobal('fetch', f)
    expect((await call({ path })).status).toBe(400)
    expect(f).not.toHaveBeenCalled()
  })

  it('blocks a missing path', async () => {
    expect((await call({})).status).toBe(400)
  })

  it('adds the server key and forwards other params, ignoring a client api_key', async () => {
    const f = upstream(); vi.stubGlobal('fetch', f)
    await call({ path: '/discover/movie', page: '2', with_genres: '28', api_key: 'attacker' })
    const url = new URL(f.mock.calls[0][0])
    expect(url.origin + url.pathname).toBe('https://api.themoviedb.org/3/discover/movie')
    expect(url.searchParams.get('api_key')).toBe('secret-key')
    expect(url.searchParams.get('page')).toBe('2')
    expect(url.searchParams.get('with_genres')).toBe('28')
    expect(url.searchParams.has('path')).toBe(false)
  })

  it('caches successful responses but not errors', async () => {
    vi.stubGlobal('fetch', upstream(200))
    expect((await call({ path: '/movie/popular' })).headers['Cache-Control']).toContain('s-maxage')
    vi.stubGlobal('fetch', upstream(404, { status_message: 'nope' }))
    const bad = await call({ path: '/movie/1' })
    expect(bad.status).toBe(404)
    expect(bad.headers['Cache-Control']).toBe('no-store')
  })

  it('returns 502 when TMDB cannot be reached', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => { throw new Error('network down') }))
    expect((await call({ path: '/movie/popular' })).status).toBe(502)
  })
})
