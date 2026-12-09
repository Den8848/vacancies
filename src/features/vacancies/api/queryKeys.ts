import type { VacanciesParams } from './vacanciesApi'

export const vacancyKeys = {
  all: ['vacancies'] as const,
  lists: () => [...vacancyKeys.all, 'list'] as const,
  list: (params: VacanciesParams) => [...vacancyKeys.lists(), params] as const,
  details: () => [...vacancyKeys.all, 'detail'] as const,
  detail: (id: number | null) => [...vacancyKeys.details(), id] as const,
}

export const cityKeys = {
  all: ['cities'] as const,
}
