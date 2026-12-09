import { describe, expect, it } from 'vitest'

import { getPaginationRange } from './getPaginationRange'

describe('getPaginationRange', () => {
  it('returns an empty list when there are no pages', () => {
    expect(getPaginationRange(1, 0)).toEqual([])
  })

  it('returns every page when they all fit', () => {
    expect(getPaginationRange(1, 1)).toEqual([1])
    expect(getPaginationRange(3, 7)).toEqual([1, 2, 3, 4, 5, 6, 7])
  })

  it('shows only the end ellipsis near the start', () => {
    expect(getPaginationRange(1, 10)).toEqual([1, 2, 3, 4, 5, 'end-ellipsis', 10])
    expect(getPaginationRange(4, 10)).toEqual([1, 2, 3, 4, 5, 'end-ellipsis', 10])
  })

  it('shows both ellipses in the middle', () => {
    expect(getPaginationRange(5, 10)).toEqual([1, 'start-ellipsis', 4, 5, 6, 'end-ellipsis', 10])
  })

  it('shows only the start ellipsis near the end', () => {
    expect(getPaginationRange(7, 10)).toEqual([1, 'start-ellipsis', 6, 7, 8, 9, 10])
    expect(getPaginationRange(10, 10)).toEqual([1, 'start-ellipsis', 6, 7, 8, 9, 10])
  })

  it('never hides a single page behind an ellipsis', () => {
    for (let page = 1; page <= 20; page += 1) {
      const items = getPaginationRange(page, 20)
      items.forEach((item, index) => {
        if (typeof item === 'number') return
        const prev = items[index - 1]
        const next = items[index + 1]
        expect(typeof prev === 'number' && typeof next === 'number' && next - prev).toBeGreaterThan(
          2,
        )
      })
    }
  })

  it('keeps a constant number of items', () => {
    const lengths = new Set(
      Array.from({ length: 20 }, (_, i) => getPaginationRange(i + 1, 20).length),
    )
    expect(lengths).toEqual(new Set([7]))
  })

  it('clamps an out-of-range current page', () => {
    expect(getPaginationRange(99, 10)).toEqual(getPaginationRange(10, 10))
    expect(getPaginationRange(-1, 10)).toEqual(getPaginationRange(1, 10))
  })

  it('supports a custom number of siblings', () => {
    expect(getPaginationRange(10, 20, 2)).toEqual([
      1,
      'start-ellipsis',
      8,
      9,
      10,
      11,
      12,
      'end-ellipsis',
      20,
    ])
  })
})
