import { describe, expect, it } from 'vitest'
import { GENRES, img, norm } from '../src/utils'

describe('img', () => {
  it('builds a TMDB image URL', () => {
    expect(img('/a.jpg')).toBe('https://image.tmdb.org/t/p/w500/a.jpg')
    expect(img('/a.jpg', 'w185')).toBe('https://image.tmdb.org/t/p/w185/a.jpg')
  })
  it('returns null when there is no image', () => {
    expect(img(null)).toBeNull()
    expect(img(undefined)).toBeNull()
  })
})

describe('norm', () => {
  it('normalises a movie', () => {
    expect(norm({ id: 1, title: 'Inception', release_date: '2010-07-16', vote_average: 8.4, poster_path: '/p.jpg', genre_ids: [28, 878] }, 'movie'))
      .toEqual({ id: 1, media: 'movie', title: 'Inception', year: '2010', rating: 8.4, poster: '/p.jpg', genre_ids: [28, 878] })
  })
  it('normalises a TV show and guesses the type when it is not given', () => {
    const r = norm({ id: 2, name: 'Dark', first_air_date: '2017-12-01' })
    expect(r).toMatchObject({ media: 'tv', title: 'Dark', year: '2017', rating: 0, poster: null })
  })
  it('reads genre ids from a details response', () => {
    expect(norm({ id: 3, title: 'X', genres: [{ id: 18 }, { id: 35 }] }, 'movie').genre_ids).toEqual([18, 35])
  })
  it('survives missing fields', () => {
    expect(norm({ id: 4 }, 'movie')).toEqual({ id: 4, media: 'movie', title: 'Untitled', year: '', rating: 0, poster: null, genre_ids: [] })
  })
})

describe('GENRES', () => {
  it('maps common TMDB ids to names', () => {
    expect(GENRES[27]).toBe('Horror')
    expect(GENRES[878]).toBe('Sci-Fi')
  })
})
