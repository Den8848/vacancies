import { forwardRef } from 'react'

import { formatNumber, pluralize } from '@/shared/lib'
import { VisuallyHidden } from '@/shared/ui'

import styles from './VacanciesHeading.module.scss'

const VACANCY_FORMS = { one: 'вакансія', few: 'вакансії', many: 'вакансій' }
const FALLBACK_TITLE = 'Вакансії'

type Props = {
  total: number | undefined
  // True while outdated results are shown; the announcement waits for the new ones.
  isUpdating: boolean
}

const getFoundLabel = (total: number) =>
  `Знайдено ${formatNumber(total)} ${pluralize(total, VACANCY_FORMS)}`

// The heading is focusable so focus can be moved to it when the page of results changes.
export const VacanciesHeading = forwardRef<HTMLHeadingElement, Props>(
  ({ total, isUpdating }, ref) => (
    <>
      <h1 ref={ref} tabIndex={-1} className={styles.heading}>
        {total === undefined ? FALLBACK_TITLE : getFoundLabel(total)}
      </h1>
      {/* Stays mounted so screen readers announce every new result count after a search. */}
      <VisuallyHidden role="status">
        {total === undefined || isUpdating ? '' : getFoundLabel(total)}
      </VisuallyHidden>
    </>
  ),
)

VacanciesHeading.displayName = 'VacanciesHeading'
