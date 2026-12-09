import { keepPreviousData, useQuery } from '@tanstack/react-query'

import { fetchVacancies, vacancyKeys } from '../api'
import { toVacanciesParams, type VacancyFilters } from '../lib'

export const useVacancies = (filters: VacancyFilters) => {
  const params = toVacanciesParams(filters)

  return useQuery({
    queryKey: vacancyKeys.list(params),
    queryFn: ({ signal }) => fetchVacancies(params, signal),
    // Keeps the current list on screen while the next page or filter result loads.
    placeholderData: keepPreviousData,
  })
}
