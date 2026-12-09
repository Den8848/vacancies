import { useQuery } from '@tanstack/react-query'

import { cityKeys, fetchCities } from '../api'

export const useCities = () =>
  useQuery({
    queryKey: cityKeys.all,
    queryFn: ({ signal }) => fetchCities(signal),
    // The list of cities is reference data that does not change during a session.
    staleTime: Infinity,
  })
