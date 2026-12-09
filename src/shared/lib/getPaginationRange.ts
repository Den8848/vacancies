export type PaginationItem = number | 'start-ellipsis' | 'end-ellipsis'

const DEFAULT_SIBLINGS = 1
const FIRST_PAGE = 1
// First page, last page, current page and two ellipses.
const FIXED_SLOTS = 5
// An ellipsis must hide at least two pages, otherwise showing the page itself takes the same space.
const MIN_HIDDEN_PAGES = 2

const range = (start: number, end: number): number[] =>
  Array.from({ length: end - start + 1 }, (_, offset) => start + offset)

export const getPaginationRange = (
  currentPage: number,
  totalPages: number,
  siblings: number = DEFAULT_SIBLINGS,
): PaginationItem[] => {
  if (totalPages < FIRST_PAGE) return []

  const totalSlots = siblings * 2 + FIXED_SLOTS
  if (totalPages <= totalSlots) return range(FIRST_PAGE, totalPages)

  const current = Math.min(Math.max(currentPage, FIRST_PAGE), totalPages)
  const leftSibling = Math.max(current - siblings, FIRST_PAGE)
  const rightSibling = Math.min(current + siblings, totalPages)

  const showStartEllipsis = leftSibling > FIRST_PAGE + MIN_HIDDEN_PAGES
  const showEndEllipsis = rightSibling < totalPages - MIN_HIDDEN_PAGES
  // Without one of the ellipses its slot is given to pages, so the length stays constant.
  const edgeBlockSize = totalSlots - MIN_HIDDEN_PAGES

  if (!showStartEllipsis) {
    return [...range(FIRST_PAGE, edgeBlockSize), 'end-ellipsis', totalPages]
  }
  if (!showEndEllipsis) {
    return [FIRST_PAGE, 'start-ellipsis', ...range(totalPages - edgeBlockSize + 1, totalPages)]
  }
  return [
    FIRST_PAGE,
    'start-ellipsis',
    ...range(leftSibling, rightSibling),
    'end-ellipsis',
    totalPages,
  ]
}
