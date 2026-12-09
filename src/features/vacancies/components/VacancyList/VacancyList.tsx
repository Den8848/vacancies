import type { ReactNode } from 'react'

import type { Vacancy } from '../../api'
import type { VacancyLinkState } from '../../lib'
import { VacancyCard } from '../VacancyCard'
import styles from './VacancyList.module.scss'

type Props = {
  vacancies: Vacancy[]
  linkState?: VacancyLinkState
  renderFavorite?: (vacancy: Vacancy) => ReactNode
}

export const VacancyList = ({ vacancies, linkState, renderFavorite }: Props) => (
  <ul className={styles.list}>
    {vacancies.map((vacancy) => (
      <li key={vacancy.id}>
        <VacancyCard
          vacancy={vacancy}
          linkState={linkState}
          favoriteSlot={renderFavorite?.(vacancy)}
        />
      </li>
    ))}
  </ul>
)
