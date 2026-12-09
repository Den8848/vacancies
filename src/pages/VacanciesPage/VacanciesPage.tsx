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
  const { filters, setFilters, setPage, resetFilters } = useVacancyFilters()
  const vacancies = useVacancies(filters)

  return (
    <>
      <VacanciesHeading total={vacancies.data?.total} />
      <VacancyFilters filters={filters} onSubmit={setFilters} />
      <VacanciesResults
        query={vacancies}
        linkState={{ search }}
        onPageChange={setPage}
        onReset={resetFilters}
        renderFavorite={(vacancy) => <FavoriteButton vacancy={vacancy} variant="icon" />}
      />
    </>
  )
}
