import { describe, expect, it } from 'vitest'

import { formatSalary } from './formatSalary'

// Intl and the formatter use non-breaking spaces; compare against readable strings.
const normalize = (value: string | null) => value?.replace(/\s/g, ' ') ?? null

describe('formatSalary', () => {
  it('formats a range', () => {
    expect(normalize(formatSalary({ from: 25000, to: 35000 }))).toBe('25 000 – 35 000 грн')
  })

  it('formats a lower bound only', () => {
    expect(normalize(formatSalary({ from: 28000 }))).toBe('від 28 000 грн')
  })

  it('formats an upper bound only', () => {
    expect(normalize(formatSalary({ to: 30000 }))).toBe('до 30 000 грн')
  })

  it('formats equal bounds as a single amount', () => {
    expect(normalize(formatSalary({ from: 40000, to: 40000 }))).toBe('40 000 грн')
  })

  it('treats null bounds as missing', () => {
    expect(normalize(formatSalary({ from: null, to: 30000 }))).toBe('до 30 000 грн')
  })

  it('keeps zero as a valid amount', () => {
    expect(normalize(formatSalary({ from: 0, to: 1000 }))).toBe('0 – 1 000 грн')
  })

  it.each([null, undefined, {}, { from: null, to: null }])('returns null for %o', (salary) => {
    expect(formatSalary(salary)).toBeNull()
  })

  it('keeps the currency on the same line as the amount', () => {
    expect(formatSalary({ from: 28000 })).toMatch(/\u00A0грн$/)
  })
})
