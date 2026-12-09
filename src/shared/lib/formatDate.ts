import { LOCALE } from './locale'

const dateFormat = new Intl.DateTimeFormat(LOCALE, {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
})

const DATE_PART_TYPES: ReadonlySet<Intl.DateTimeFormatPartTypes> = new Set(['day', 'month', 'year'])

// The locale appends a «р.» suffix to the year, which the design omits: «28 листопада 2026».
export const formatDate = (date: Date | string): string =>
  dateFormat
    .formatToParts(new Date(date))
    .filter((part) => DATE_PART_TYPES.has(part.type))
    .map((part) => part.value)
    .join(' ')
