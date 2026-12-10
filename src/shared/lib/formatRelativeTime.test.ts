import { describe, expect, it } from 'vitest'

import { formatRelativeTime } from './formatRelativeTime'

const NOW = new Date(2026, 11, 10, 12, 0, 0)

const minutesAgo = (minutes: number) => new Date(NOW.getTime() - minutes * 60 * 1000)
const hoursAgo = (hours: number) => minutesAgo(hours * 60)
const daysAgo = (days: number) => hoursAgo(days * 24)

describe('formatRelativeTime', () => {
  it('returns "now" for less than a minute', () => {
    expect(formatRelativeTime(new Date(NOW.getTime() - 20 * 1000), NOW)).toBe('зараз')
  })

  it('treats future dates as now', () => {
    expect(formatRelativeTime(minutesAgo(-5), NOW)).toBe('зараз')
  })

  it.each([
    [minutesAgo(5), '5 хвилин тому'],
    [hoursAgo(2), '2 години тому'],
    [hoursAgo(5), '5 годин тому'],
    [daysAgo(1), 'вчора'],
    [daysAgo(2), '2 дні тому'],
    [daysAgo(5), '5 днів тому'],
    [daysAgo(14), '2 тижні тому'],
    [daysAgo(60), '2 місяці тому'],
    [daysAgo(365 * 3), '3 роки тому'],
  ])('%s → %s', (date, expected) => {
    expect(formatRelativeTime(date, NOW)).toBe(expected)
  })

  it('accepts ISO strings', () => {
    expect(formatRelativeTime(hoursAgo(2).toISOString(), NOW)).toBe('2 години тому')
  })

  // The API returns timestamps exactly N hours before its own clock, and latency shifts them
  // by a few seconds either way; the label must not flicker between refetches.
  it.each([-3, 3])('is stable when a whole-hour timestamp is off by %i s', (offsetSeconds) => {
    const date = new Date(hoursAgo(2).getTime() + offsetSeconds * 1000)
    expect(formatRelativeTime(date, NOW)).toBe('2 години тому')
  })

  it('rounds down to the largest whole unit', () => {
    expect(formatRelativeTime(minutesAgo(119), NOW)).toBe('1 годину тому')
  })
})
