import type { UseQueryResult } from '@tanstack/react-query'
import type { ReactNode } from 'react'

import { isApiError } from '@/shared/api'
import { cn } from '@/shared/lib'
import { Button, Pagination } from '@/shared/ui'

import type { VacanciesPage, Vacancy } from '../../api'
import { FIRST_PAGE, type VacancyLinkState } from '../../lib'
import { VacanciesStatus } from '../VacanciesStatus'
import { VacancyList } from '../VacancyList'
import { VacancyListSkeleton } from '../VacancyListSkeleton'
import styles from './VacanciesResults.module.scss'

type Props = {
  query: UseQueryResult<VacanciesPage>
  linkState?: VacancyLinkState
  onPageChange: (page: number) => void
  onReset: () => void
  renderFavorite?: (vacancy: Vacancy) => ReactNode
}

// fetch rejects with a TypeError only when the request never reached the server.
const getErrorDescription = (error: Error) =>
  error instanceof TypeError
    ? "Перевірте з'єднання з інтернетом і спробуйте ще раз."
    : 'Сервіс тимчасово недоступний. Спробуйте ще раз трохи згодом.'

export const VacanciesResults = ({
  query,
  linkState,
  onPageChange,
  onReset,
  renderFavorite,
}: Props) => {
  const { data, error, isPending, isError, isFetching, isPlaceholderData, refetch } = query

  if (isPending) return <VacancyListSkeleton />

  if (isError) {
    // A 422 means the filters themselves are invalid (e.g. an unknown city id in the URL),
    // so retrying is pointless and resetting is the only way out.
    if (isApiError(error) && error.isValidationError) {
      return (
        <VacanciesStatus
          isError
          title="Не вдалося завантажити вакансії"
          description="Фільтри містять некоректні значення. Скиньте їх, щоб побачити всі вакансії."
          actions={<Button onClick={onReset}>Скинути фільтри</Button>}
        />
      )
    }

    return (
      <VacanciesStatus
        isError
        title="Не вдалося завантажити вакансії"
        description={getErrorDescription(error)}
        actions={
          <Button onClick={() => void refetch()} disabled={isFetching}>
            Спробувати ще
          </Button>
        }
      />
    )
  }

  if (data.items.length === 0) {
    // The API returns an empty page instead of an error when ?page= is past the end.
    const isPastLastPage = data.total > 0

    return isPastLastPage ? (
      <VacanciesStatus
        title="Такої сторінки немає"
        description="Схоже, посилання застаріло: вакансій стало менше."
        actions={<Button onClick={() => onPageChange(FIRST_PAGE)}>До першої сторінки</Button>}
      />
    ) : (
      <VacanciesStatus
        title="Нічого не знайдено"
        description="Спробуйте змінити запит або прибрати частину фільтрів."
        actions={<Button onClick={onReset}>Скинути фільтри</Button>}
      />
    )
  }

  return (
    <div
      className={cn(styles.results, isPlaceholderData && styles.stale)}
      aria-busy={isPlaceholderData}
    >
      <VacancyList vacancies={data.items} linkState={linkState} renderFavorite={renderFavorite} />
      <Pagination page={data.page} pages={data.pages} onPageChange={onPageChange} />
    </div>
  )
}
