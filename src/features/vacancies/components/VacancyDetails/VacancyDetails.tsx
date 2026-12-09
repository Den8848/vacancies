import { useId, type ReactNode } from 'react'

import { formatDate, formatSalary } from '@/shared/lib'
import { Avatar, Badge, Icon, Tag } from '@/shared/ui'

import type { Vacancy } from '../../api'
import { getLocationLabel, splitParagraphs } from '../../lib'
import styles from './VacancyDetails.module.scss'

type Props = {
  vacancy: Vacancy
  favoriteSlot?: ReactNode
}

export const VacancyDetails = ({ vacancy, favoriteSlot }: Props) => {
  const titleId = useId()
  const descriptionId = useId()
  const { title, company, city, remote, salary, tags, description, publishedAt, isHot, isClosed } =
    vacancy

  const locationLabel = getLocationLabel(city, remote)
  const salaryLabel = formatSalary(salary)
  const paragraphs = splitParagraphs(description)
  const hasBadges = isHot || isClosed

  return (
    <article className={styles.card} aria-labelledby={titleId}>
      <header className={styles.header}>
        <div className={styles.identity}>
          <Avatar name={company.name} src={company.logo} variant="details" />
          <div className={styles.heading}>
            <h1 id={titleId} className={styles.title}>
              {title}
            </h1>
            <p className={styles.company}>{company.name}</p>
            {hasBadges && (
              <div className={styles.badges}>
                {isHot && (
                  <Badge variant="hot" size="md">
                    Гаряча
                  </Badge>
                )}
                {isClosed && (
                  <Badge variant="closed" size="md">
                    Вакансію закрито
                  </Badge>
                )}
              </div>
            )}
          </div>
        </div>
        {favoriteSlot && <div className={styles.action}>{favoriteSlot}</div>}
      </header>

      <hr className={styles.divider} />

      <dl className={styles.facts}>
        {locationLabel && (
          <div className={styles.fact}>
            <dt className={styles.label}>Місто</dt>
            <dd className={styles.value}>
              <Icon name="map-pin" size={16} />
              {locationLabel}
            </dd>
          </div>
        )}
        {salaryLabel && (
          <div className={styles.fact}>
            <dt className={styles.label}>Зарплата</dt>
            <dd className={styles.value}>{salaryLabel}</dd>
          </div>
        )}
        <div className={styles.fact}>
          <dt className={styles.label}>Опубліковано</dt>
          <dd className={styles.value}>
            <time dateTime={publishedAt}>{formatDate(publishedAt)}</time>
          </dd>
        </div>
      </dl>

      {tags.length > 0 && (
        <ul className={styles.tags} aria-label="Навички">
          {tags.map((tag) => (
            <li key={tag}>
              <Tag>{tag}</Tag>
            </li>
          ))}
        </ul>
      )}

      <hr className={styles.divider} />

      <section className={styles.description} aria-labelledby={descriptionId}>
        <h2 id={descriptionId} className={styles.descriptionTitle}>
          Опис вакансії
        </h2>
        {paragraphs.map((paragraph) => (
          <p key={paragraph.key} className={styles.paragraph}>
            {paragraph.text}
          </p>
        ))}
      </section>
    </article>
  )
}
