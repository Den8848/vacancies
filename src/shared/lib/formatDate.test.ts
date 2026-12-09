import { describe, expect, it } from 'vitest'

import { formatDate } from './formatDate'

describe('formatDate', () => {
  it('formats a date with the month in the genitive case and no year suffix', () => {
    expect(formatDate(new Date(2026, 10, 28, 12))).toBe('28 листопада 2026')
  })

  it('accepts ISO strings', () => {
    expect(formatDate(new Date(2026, 0, 3, 12).toISOString())).toBe('3 січня 2026')
  })
})
