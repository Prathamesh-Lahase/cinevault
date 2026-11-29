export const img = (p, s = 'w500') => (p ? `https://image.tmdb.org/t/p/${s}${p}` : null)
export const GENRES = { 28: 'Action', 12: 'Adventure', 16: 'Animation', 35: 'Comedy', 80: 'Crime', 99: 'Documentary', 18: 'Drama', 10751: 'Family', 14: 'Fantasy', 36: 'History', 27: 'Horror', 10402: 'Music', 9648: 'Mystery', 10749: 'Romance', 878: 'Sci-Fi', 10770: 'TV Movie', 53: 'Thriller', 10752: 'War', 37: 'Western', 10759: 'Action & Adventure', 10762: 'Kids', 10763: 'News', 10764: 'Reality', 10765: 'Sci-Fi & Fantasy', 10766: 'Soap', 10767: 'Talk', 10768: 'War & Politics' }
export const norm = (m, media) => ({
  id: m.id,
  media: media || m.media_type || (m.first_air_date !== undefined && m.release_date === undefined ? 'tv' : 'movie'),
  title: m.title || m.name || 'Untitled',
  year: (m.release_date || m.first_air_date || '').slice(0, 4),
  rating: m.vote_average || 0,
  poster: m.poster_path || null,
  genre_ids: m.genre_ids || (m.genres || []).map((g) => g.id)
})
