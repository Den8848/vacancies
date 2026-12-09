import { LOCALE } from './locale'

export type SalaryRange = {
  from?: number | null
  to?: number | null
}

const CURRENCY = 'грн'
const NBSP = ' '

const numberFormat = new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 0 })

const formatAmount = (value: number) => numberFormat.format(value)
const withCurrency = (text: string) => `${text}${NBSP}${CURRENCY}`

export const formatSalary = (salary: SalaryRange | null | undefined): string | null => {
  if (!salary) return null

  const from = typeof salary.from === 'number' ? salary.from : null
  const to = typeof salary.to === 'number' ? salary.to : null

  if (from !== null && to !== null) {
    if (from === to) return withCurrency(formatAmount(from))
    return withCurrency(`${formatAmount(from)}${NBSP}– ${formatAmount(to)}`)
  }
  if (from !== null) return withCurrency(`від${NBSP}${formatAmount(from)}`)
  if (to !== null) return withCurrency(`до${NBSP}${formatAmount(to)}`)

  return null
}
