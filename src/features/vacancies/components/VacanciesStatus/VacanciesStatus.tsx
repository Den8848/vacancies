import type { ReactNode } from 'react'

import styles from './VacanciesStatus.module.scss'

type Props = {
  title: string
  description: string
  actions?: ReactNode
  isError?: boolean
  // h1 when the status replaces the page content (e.g. a missing vacancy), h2 inside a page.
  headingLevel?: 'h1' | 'h2'
}

export const VacanciesStatus = ({
  title,
  description,
  actions,
  isError = false,
  headingLevel: Heading = 'h2',
}: Props) => (
  <section className={styles.status} role={isError ? 'alert' : 'status'}>
    <Heading className={styles.title}>{title}</Heading>
    <p className={styles.description}>{description}</p>
    {actions && <div className={styles.actions}>{actions}</div>}
  </section>
)
