import { useId, type ReactNode } from 'react'
import { Link } from 'react-router'

import { ROUTES } from '@/shared/config/routes'
import { cn, formatRelativeTime } from '@/shared/lib'
import { Avatar, Badge, Tag } from '@/shared/ui'

import type { Vacancy } from '../../api'
import type { VacancyLinkState } from '../../lib'
import { VacancyLocation } from '../VacancyLocation'
import { VacancySalary } from '../VacancySalary'
import styles from './VacancyCard.module.scss'

type Props = {
  vacancy: Vacancy
  linkState?: VacancyLinkState
  // Rendered above the stretched link, so it stays independently clickable.
  favoriteSlot?: ReactNode
}

export const VacancyCard = ({ vacancy, linkState, favoriteSlot }: Props) => {
  const titleId = useId()
  const { id, title, company, city, remote, salary, tags, publishedAt, isHot, isClosed } = vacancy
  const hasBadges = isHot || isClosed

  return (
    <article className={cn(styles.card, isClosed && styles.closed)} aria-labelledby={titleId}>
      <Avatar name={company.name} src={company.logo} className={styles.avatar} />

      <div className={styles.main}>
        <div className={styles.header}>
          <div className={styles.titleRow}>
            <h2 id={titleId} className={styles.title}>
              <Link to={ROUTES.vacancy(id)} state={linkState} className={styles.link}>
                {title}
              </Link>
            </h2>
            {hasBadges && (
              <div className={styles.badges}>
                {isHot && <Badge variant="hot">Гаряча</Badge>}
                {isClosed && <Badge variant="closed">Вакансію закрито</Badge>}
              </div>
            )}
          </div>
          <p className={styles.company}>{company.name}</p>
        </div>

        <div className={styles.meta}>
          <VacancyLocation city={city} remote={remote} className={styles.location} />
          <VacancySalary salary={salary} className={styles.salary} />
        </div>

        {tags.length > 0 && (
          <ul className={styles.tags} aria-label="Навички">
            {tags.map((tag) => (
              <li key={tag}>
                <Tag>{tag}</Tag>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className={styles.aside}>
        {favoriteSlot && <div className={styles.favorite}>{favoriteSlot}</div>}
        <time dateTime={publishedAt} className={styles.time}>
          {formatRelativeTime(publishedAt)}
        </time>
      </div>
    </article>
  )
}
