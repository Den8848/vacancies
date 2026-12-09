import { describe, expect, it } from 'vitest'

import { getBackSearch } from './linkState'
import { parseVacancyId } from './parseVacancyId'
import { splitParagraphs } from './splitParagraphs'

describe('parseVacancyId', () => {
  it('parses a positive integer', () => {
    expect(parseVacancyId('1001')).toBe(1001)
  })

  it.each([undefined, '', 'abc', '1.5', '-1', '0', '1e3', '99999999999999999999'])(
    'rejects %s',
    (param) => {
      expect(parseVacancyId(param)).toBeNull()
    },
  )
})

describe('splitParagraphs', () => {
  it('splits by newlines and drops blank lines', () => {
    expect(splitParagraphs('Перший.\n\n  Другий.  \n').map((p) => p.text)).toEqual([
      'Перший.',
      'Другий.',
    ])
  })

  it('gives repeated paragraphs distinct keys', () => {
    const keys = splitParagraphs('Так.\nТак.').map((p) => p.key)
    expect(new Set(keys).size).toBe(2)
  })
})

describe('getBackSearch', () => {
  it('returns the saved search', () => {
    expect(getBackSearch({ search: '?q=react&page=2' })).toBe('?q=react&page=2')
  })

  it.each([null, undefined, 'x', { search: 42 }, { search: 'q=react' }])(
    'falls back to an empty search for %o',
    (state) => {
      expect(getBackSearch(state)).toBe('')
    },
  )
})
