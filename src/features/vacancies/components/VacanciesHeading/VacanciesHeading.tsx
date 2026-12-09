import { formatNumber, pluralize } from '@/shared/lib'

import styles from './VacanciesHeading.module.scss'

const VACANCY_FORMS = { one: 'вакансія', few: 'вакансії', many: 'вакансій' }
const FALLBACK_TITLE = 'Вакансії'

type Props = {
  total: number | undefined
}

export const VacanciesHeading = ({ total }: Props) => (
  <h1 className={styles.heading}>
    {total === undefined
      ? FALLBACK_TITLE
      : `Знайдено ${formatNumber(total)} ${pluralize(total, VACANCY_FORMS)}`}
  </h1>
)
