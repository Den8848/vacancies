import { z } from 'zod'

import type { VacanciesParams } from '../api'

export type VacancyFilters = {
  q: string
  city: number | null
  salaryFrom: number | null
  remote: boolean
  page: number
}

export type VacancyFilterValues = Omit<VacancyFilters, 'page'>

export const FIRST_PAGE = 1

export const DEFAULT_FILTERS: VacancyFilters = {
  q: '',
  city: null,
  salaryFrom: null,
  remote: false,
  page: FIRST_PAGE,
}

const PARAM_KEYS = ['q', 'city', 'salaryFrom', 'remote', 'page'] as const satisfies ReadonlyArray<
  keyof VacancyFilters
>

const REMOTE_PARAM_VALUE = '1'

const toNumber = (value: unknown) =>
  typeof value === 'string' && value.trim() !== '' ? Number(value) : undefined

// Every field falls back to its default independently, so one bad parameter does not reset the rest.
const searchParamsSchema = z.object({
  q: z.string().trim().catch(DEFAULT_FILTERS.q),
  city: z.preprocess(toNumber, z.number().int().positive().nullable()).catch(DEFAULT_FILTERS.city),
  salaryFrom: z
    .preprocess(toNumber, z.number().int().nonnegative().nullable())
    .catch(DEFAULT_FILTERS.salaryFrom),
  remote: z
    .literal(REMOTE_PARAM_VALUE)
    .transform(() => true)
    .catch(DEFAULT_FILTERS.remote),
  page: z.preprocess(toNumber, z.number().int().positive()).catch(DEFAULT_FILTERS.page),
})

export const parseFilters = (searchParams: URLSearchParams): VacancyFilters =>
  searchParamsSchema.parse(
    Object.fromEntries(PARAM_KEYS.map((key) => [key, searchParams.get(key) ?? undefined])),
  )

// Defaults and empty values are omitted to keep URLs short and canonical.
export const serializeFilters = ({
  q,
  city,
  salaryFrom,
  remote,
  page,
}: VacancyFilters): URLSearchParams => {
  const params = new URLSearchParams()
  const query = q.trim()

  if (query) params.set('q', query)
  if (city !== null) params.set('city', String(city))
  if (salaryFrom !== null) params.set('salaryFrom', String(salaryFrom))
  if (remote) params.set('remote', REMOTE_PARAM_VALUE)
  if (page > FIRST_PAGE) params.set('page', String(page))

  return params
}

export const toVacanciesParams = ({
  q,
  city,
  salaryFrom,
  remote,
  page,
}: VacancyFilters): VacanciesParams => ({
  q: q || undefined,
  city: city ?? undefined,
  salaryFrom: salaryFrom ?? undefined,
  remote: remote || undefined,
  page,
})
