// All TMDB calls go through /api/tmdb (api/tmdb.js). The API key never reaches the browser.
async function get(path, params = {}) {
  const url = new URL('/api/tmdb', window.location.origin)
  url.search = new URLSearchParams({ path, language: 'en-US', ...params })
  const res = await fetch(url)
  const body = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(body.error === 'MISSING_KEY' ? 'MISSING_KEY' : res.status === 401 ? 'Invalid TMDB API key.' : `TMDB request failed (${res.status}).`)
  return body
}

export const tmdb = {
  trending: () => get('/trending/movie/week'),
  popular: () => get('/movie/popular'),
  topRated: () => get('/movie/top_rated'),
  upcoming: () => get('/movie/upcoming'),
  nowPlaying: () => get('/movie/now_playing'),
  popularTv: () => get('/tv/popular'),
  genres: (type) => get(`/genre/${type}/list`),
  discover: (type, params) => get(`/discover/${type}`, params),
  search: (type, params) => get(`/search/${type}`, params),
  details: (type, id) => get(`/${type}/${id}`, { append_to_response: 'credits,videos,similar' }),
  recommendations: (type, id) => get(`/${type}/${id}/recommendations`),
  person: (id) => get(`/person/${id}`, { append_to_response: 'combined_credits' }),
  basic: (type, id) => get(`/${type}/${id}`),
  gems: (type = 'movie', p = {}) => get(`/discover/${type}`, { sort_by: 'vote_average.desc', 'vote_average.gte': 7.4, 'vote_count.gte': type === 'tv' ? 150 : 400, 'vote_count.lte': type === 'tv' ? 1500 : 5000, ...p }),
  providers: (type, id) => get(`/${type}/${id}/watch/providers`)
}
