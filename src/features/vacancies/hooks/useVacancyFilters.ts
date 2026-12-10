import { useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router'

import { FIRST_PAGE, parseFilters, serializeFilters, type VacancyFilterValues } from '../lib'

// URL search params are the single source of truth for filters and the current page.
export const useVacancyFilters = () => {
  const [searchParams, setSearchParams] = useSearchParams()
  const filters = useMemo(() => parseFilters(searchParams), [searchParams])

  const navigate = useCallback(
    (next: URLSearchParams) => {
      // The router pushes a new history entry even for the same URL, so a repeated search
      // would make the user press "back" several times to leave the page.
      if (next.toString() === searchParams.toString()) return
      setSearchParams(next)
    },
    [searchParams, setSearchParams],
  )

  const setFilters = useCallback(
    (values: VacancyFilterValues) => {
      navigate(serializeFilters({ ...values, page: FIRST_PAGE }))
    },
    [navigate],
  )

  const setPage = useCallback(
    (page: number) => {
      navigate(serializeFilters({ ...filters, page }))
    },
    [filters, navigate],
  )

  const resetFilters = useCallback(() => {
    navigate(new URLSearchParams())
  }, [navigate])

  return { filters, setFilters, setPage, resetFilters }
}
