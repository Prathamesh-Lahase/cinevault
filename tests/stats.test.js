import { describe, expect, it } from 'vitest'
import { dayKey, fmtTime } from '../src/hooks/useWatchStats'

describe('fmtTime', () => {
  it('formats minutes as hours and minutes', () => {
    expect(fmtTime(0)).toBe('0h 0m')
    expect(fmtTime(59)).toBe('0h 59m')
    expect(fmtTime(148)).toBe('2h 28m')
    expect(fmtTime(1500)).toBe('25h 0m')
  })
})

describe('dayKey', () => {
  it('returns a zero-padded local date', () => {
    expect(dayKey(new Date(2026, 0, 5, 23, 59).getTime())).toBe('2026-01-05')
    expect(dayKey(new Date(2026, 10, 29, 0, 1).getTime())).toBe('2026-11-29')
  })
  it('gives the same key for any time on the same day', () => {
    expect(dayKey(new Date(2026, 5, 1, 0, 0).getTime())).toBe(dayKey(new Date(2026, 5, 1, 23, 59).getTime()))
  })
})
