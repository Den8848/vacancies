import { http, HttpResponse } from 'msw'

import { env } from '@/shared/config/env'

import { createCity, createVacanciesPage, createVacancy } from './fixtures'

export const apiUrl = (path: string) => `${env.apiBaseUrl}${path}`

export const handlers = [
  http.get(apiUrl('/vacancies'), () =>
    HttpResponse.json(createVacanciesPage([createVacancy(), createVacancy(), createVacancy()])),
  ),
  http.get(apiUrl('/vacancies/:id'), ({ params }) =>
    HttpResponse.json(createVacancy({ id: Number(params.id) })),
  ),
  http.get(apiUrl('/cities'), () =>
    HttpResponse.json([createCity(), createCity({ id: 2, name: 'Львів' })]),
  ),
  http.post(apiUrl('/favorites/:id'), () => new HttpResponse(null, { status: 204 })),
  http.delete(apiUrl('/favorites/:id'), () => new HttpResponse(null, { status: 204 })),
]
