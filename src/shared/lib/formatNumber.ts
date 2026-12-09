import { LOCALE } from './locale'

const numberFormat = new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 0 })

export const formatNumber = (value: number): string => numberFormat.format(value)
