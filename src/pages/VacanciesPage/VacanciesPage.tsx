import { useRef } from 'react'
import { useLocation } from 'react-router'

import { FavoriteButton } from '@/features/favorites'
import {
  VacanciesHeading,
  VacanciesResults,
  VacancyFilters,
  useVacancies,
  useVacancyFilters,
} from '@/features/vacancies'
import { useDocumentTitle } from '@/shared/lib'

export const VacanciesPage = () => {
  useDocumentTitle()
  const { search } = useLocation()
  const headingRef = useRef<HTMLHeadingElement>(null)
  const { filters, setFilters, setPage, resetFilters } = useVacancyFilters()
  const vacancies = useVacancies(filters)

  // The pagination sits at the bottom while the page scrolls to the top: focus follows the view.
  const handlePageChange = (page: number) => {
    setPage(page)
    headingRef.current?.focus({ preventScroll: true })
  }

  return (
    <>
      <VacanciesHeading
        ref={headingRef}
        total={vacancies.data?.total}
        isUpdating={vacancies.isPlaceholderData}
      />
      <VacancyFilters filters={filters} onSubmit={setFilters} />
      <VacanciesResults
        query={vacancies}
        linkState={{ search }}
        onPageChange={handlePageChange}
        onReset={resetFilters}
        renderFavorite={(vacancy) => <FavoriteButton vacancy={vacancy} variant="icon" />}
      />
    </>
  )
}
