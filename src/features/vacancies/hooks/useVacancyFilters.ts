import { useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router'

import { FIRST_PAGE, parseFilters, serializeFilters, type VacancyFilterValues } from '../lib'

// URL search params are the single source of truth for filters and the current page.
export const useVacancyFilters = () => {
  const [searchParams, setSearchParams] = useSearchParams()
  const filters = useMemo(() => parseFilters(searchParams), [searchParams])

  const setFilters = useCallback(
    (values: VacancyFilterValues) => {
      setSearchParams(serializeFilters({ ...values, page: FIRST_PAGE }))
    },
    [setSearchParams],
  )

  const setPage = useCallback(
    (page: number) => {
      setSearchParams((current) => serializeFilters({ ...parseFilters(current), page }))
    },
    [setSearchParams],
  )

  const resetFilters = useCallback(() => {
    setSearchParams(new URLSearchParams())
  }, [setSearchParams])

  return { filters, setFilters, setPage, resetFilters }
}
