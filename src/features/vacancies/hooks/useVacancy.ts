import { skipToken, useQuery, useQueryClient } from '@tanstack/react-query'

import { fetchVacancy, vacancyKeys, type VacanciesPage, type Vacancy } from '../api'

export const useVacancy = (id: number | null) => {
  const queryClient = useQueryClient()

  return useQuery<Vacancy>({
    queryKey: vacancyKeys.detail(id),
    queryFn: id === null ? skipToken : ({ signal }) => fetchVacancy(id, signal),
    // Coming from the list, the vacancy is already cached: render it instantly while fresh data loads.
    placeholderData: () =>
      queryClient
        .getQueriesData<VacanciesPage>({ queryKey: vacancyKeys.lists() })
        .flatMap(([, page]) => page?.items ?? [])
        .find((vacancy) => vacancy.id === id),
  })
}
