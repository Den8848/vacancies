import type { ReactNode } from 'react'

import styles from './VacanciesStatus.module.scss'

type Props = {
  title: string
  description: string
  actions: ReactNode
  isError?: boolean
}

export const VacanciesStatus = ({ title, description, actions, isError = false }: Props) => (
  <section className={styles.status} role={isError ? 'alert' : 'status'}>
    <h2 className={styles.title}>{title}</h2>
    <p className={styles.description}>{description}</p>
    <div className={styles.actions}>{actions}</div>
  </section>
)
