import { formatNumber } from './formatNumber'

export type SalaryRange = {
  from?: number | null
  to?: number | null
}

const CURRENCY = 'грн'
const NBSP = '\u00A0'

const withCurrency = (text: string) => `${text}${NBSP}${CURRENCY}`

export const formatSalary = (salary: SalaryRange | null | undefined): string | null => {
  if (!salary) return null

  const from = typeof salary.from === 'number' ? salary.from : null
  const to = typeof salary.to === 'number' ? salary.to : null

  if (from !== null && to !== null) {
    if (from === to) return withCurrency(formatNumber(from))
    return withCurrency(`${formatNumber(from)}${NBSP}– ${formatNumber(to)}`)
  }
  if (from !== null) return withCurrency(`від${NBSP}${formatNumber(from)}`)
  if (to !== null) return withCurrency(`до${NBSP}${formatNumber(to)}`)

  return null
}
