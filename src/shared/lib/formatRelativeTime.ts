import { LOCALE } from './locale'

const MS_IN_SECOND = 1000
const MINUTE = 60
const MS_IN_MINUTE = MINUTE * MS_IN_SECOND
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR
const WEEK = 7 * DAY
const MONTH = 30 * DAY
const YEAR = 365 * DAY

const UNITS: ReadonlyArray<{ unit: Intl.RelativeTimeFormatUnit; seconds: number }> = [
  { unit: 'year', seconds: YEAR },
  { unit: 'month', seconds: MONTH },
  { unit: 'week', seconds: WEEK },
  { unit: 'day', seconds: DAY },
  { unit: 'hour', seconds: HOUR },
  { unit: 'minute', seconds: MINUTE },
]

// "auto" produces words like «учора», but for 2 it switches to «позавчора», while the design expects «2 дні тому».
const wordFormat = new Intl.RelativeTimeFormat(LOCALE, { numeric: 'auto' })
const numericFormat = new Intl.RelativeTimeFormat(LOCALE, { numeric: 'always' })

// CLDR spells it «учора»; the design uses the equally standard «вчора».
const YESTERDAY = 'вчора'

export const formatRelativeTime = (date: Date | string, now: Date = new Date()): string => {
  const elapsedMs = now.getTime() - new Date(date).getTime()
  // Rounded to the nearest minute first: the API returns timestamps exactly N hours before its own
  // clock, so network latency and clock skew of a few seconds would otherwise flip the result
  // between N - 1 and N on every refetch. Future dates (skew) are treated as "now".
  const elapsedSeconds = Math.max(0, Math.round(elapsedMs / MS_IN_MINUTE) * MINUTE)
  const match = UNITS.find(({ seconds }) => elapsedSeconds >= seconds)

  if (!match) return wordFormat.format(0, 'second')

  const value = Math.floor(elapsedSeconds / match.seconds)
  if (value === 1 && match.unit === 'day') return YESTERDAY

  const formatter = value === 1 ? wordFormat : numericFormat

  return formatter.format(-value, match.unit)
}
