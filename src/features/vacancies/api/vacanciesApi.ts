import { httpClient } from '@/shared/api'

import { citiesSchema, vacanciesPageSchema, vacancySchema } from './schemas'

export type VacanciesParams = {
  q?: string
  city?: number
  salaryFrom?: number
  remote?: boolean
  page?: number
}

// The API expects remote=1 and treats a missing parameter as "any".
const REMOTE_FLAG = 1

export const fetchVacancies = ({ remote, ...params }: VacanciesParams, signal?: AbortSignal) =>
  httpClient.request('/vacancies', {
    params: { ...params, remote: remote ? REMOTE_FLAG : undefined },
    schema: vacanciesPageSchema,
    signal,
  })

export const fetchVacancy = (id: number, signal?: AbortSignal) =>
  httpClient.request(`/vacancies/${id}`, { schema: vacancySchema, signal })

export const fetchCities = (signal?: AbortSignal) =>
  httpClient.request('/cities', { schema: citiesSchema, signal })
