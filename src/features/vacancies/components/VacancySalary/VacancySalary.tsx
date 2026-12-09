import { cn, formatSalary } from '@/shared/lib'

import type { Salary } from '../../api'
import styles from './VacancySalary.module.scss'

type Props = {
  salary: Salary | null
  className?: string
}

export const VacancySalary = ({ salary, className }: Props) => {
  const label = formatSalary(salary)
  if (!label) return null

  return <p className={cn(styles.salary, className)}>{label}</p>
}
