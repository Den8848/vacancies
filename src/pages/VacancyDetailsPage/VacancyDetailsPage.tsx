import { useLocation, useParams } from 'react-router'

import { FavoriteButton } from '@/features/favorites'
import { getBackSearch, parseVacancyId, VacancyDetailsContent } from '@/features/vacancies'
import { ROUTES } from '@/shared/config/routes'
import { BackLink } from '@/shared/ui'

import styles from './VacancyDetailsPage.module.scss'

export const VacancyDetailsPage = () => {
  const { id } = useParams()
  // Location state is typed as any by the router; it is validated by getBackSearch.
  const state: unknown = useLocation().state

  return (
    <div className={styles.page}>
      <BackLink to={{ pathname: ROUTES.home, search: getBackSearch(state) }}>
        До списку вакансій
      </BackLink>
      <VacancyDetailsContent
        id={parseVacancyId(id)}
        renderFavorite={(vacancy) => <FavoriteButton vacancy={vacancy} variant="button" />}
      />
    </div>
  )
}
