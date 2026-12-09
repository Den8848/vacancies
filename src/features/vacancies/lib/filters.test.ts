import { describe, expect, it } from 'vitest'

import { DEFAULT_FILTERS, parseFilters, serializeFilters, toVacanciesParams } from './filters'

const parse = (search: string) => parseFilters(new URLSearchParams(search))

describe('parseFilters', () => {
  it('returns defaults for empty params', () => {
    expect(parse('')).toEqual(DEFAULT_FILTERS)
  })

  it('parses valid params', () => {
    expect(parse('q=%20react%20&city=2&salaryFrom=30000&remote=1&page=3')).toEqual({
      q: 'react',
      city: 2,
      salaryFrom: 30000,
      remote: true,
      page: 3,
    })
  })

  it('falls back to the default for each invalid param independently', () => {
    expect(parse('q=react&city=kyiv&salaryFrom=-5&remote=yes&page=0')).toEqual({
      ...DEFAULT_FILTERS,
      q: 'react',
    })
  })

  it.each(['1.5', 'abc', '', ' '])('rejects page "%s"', (page) => {
    expect(parse(`page=${page}`).page).toBe(1)
  })

  it('accepts zero salary', () => {
    expect(parse('salaryFrom=0').salaryFrom).toBe(0)
  })
})

describe('serializeFilters', () => {
  it('omits defaults and empty values', () => {
    expect(serializeFilters({ ...DEFAULT_FILTERS, q: '   ' }).toString()).toBe('')
  })

  it('serializes every non-default value', () => {
    const params = serializeFilters({
      q: ' react ',
      city: 2,
      salaryFrom: 0,
      remote: true,
      page: 2,
    })
    expect(params.toString()).toBe('q=react&city=2&salaryFrom=0&remote=1&page=2')
  })

  it('round-trips through parseFilters', () => {
    const filters = { q: 'дизайнер', city: 5, salaryFrom: 20000, remote: true, page: 4 }
    expect(parseFilters(serializeFilters(filters))).toEqual(filters)
  })
})

describe('toVacanciesParams', () => {
  it('drops empty values so they do not reach the request', () => {
    expect(toVacanciesParams(DEFAULT_FILTERS)).toEqual({
      q: undefined,
      city: undefined,
      salaryFrom: undefined,
      remote: undefined,
      page: 1,
    })
  })
})
