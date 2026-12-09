import type { ReactNode } from 'react'

import { isApiError } from '@/shared/api'
import { useDocumentTitle } from '@/shared/lib'
import { Button } from '@/shared/ui'

import type { Vacancy } from '../../api'
import { useVacancy } from '../../hooks'
import { VacanciesStatus } from '../VacanciesStatus'
import { VacancyDetails } from '../VacancyDetails'
import { VacancyDetailsSkeleton } from '../VacancyDetailsSkeleton'

const LOADING_TITLE = 'Вакансія'
const NOT_FOUND_TITLE = 'Вакансію не знайдено'
const ERROR_TITLE = 'Не вдалося завантажити вакансію'

type Props = {
  // null when the URL does not contain a valid id: treated as not found without a request.
  id: number | null
  renderFavorite?: (vacancy: Vacancy) => ReactNode
}

export const VacancyDetailsContent = ({ id, renderFavorite }: Props) => {
  const { data, error, isError, isFetching, refetch } = useVacancy(id)
  const isNotFound = id === null || (isApiError(error) && error.isNotFound)

  const documentTitle = isNotFound
    ? NOT_FOUND_TITLE
    : (data?.title ?? (isError ? ERROR_TITLE : LOADING_TITLE))
  useDocumentTitle(documentTitle)

  if (isNotFound) {
    return (
      <VacanciesStatus
        headingLevel="h1"
        title={NOT_FOUND_TITLE}
        description="Можливо, її видалили або посилання застаріло."
      />
    )
  }

  if (isError) {
    return (
      <VacanciesStatus
        isError
        headingLevel="h1"
        title={ERROR_TITLE}
        description="Перевірте з'єднання з інтернетом і спробуйте ще раз."
        actions={
          <Button onClick={() => void refetch()} disabled={isFetching}>
            Спробувати ще
          </Button>
        }
      />
    )
  }

  if (!data) return <VacancyDetailsSkeleton />

  return <VacancyDetails vacancy={data} favoriteSlot={renderFavorite?.(data)} />
}
