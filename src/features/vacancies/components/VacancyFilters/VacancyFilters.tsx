import { zodResolver } from '@hookform/resolvers/zod'
import { useId, useMemo } from 'react'
import { Controller, useForm } from 'react-hook-form'

import { Button, Checkbox, Input, Select } from '@/shared/ui'

import { useCities } from '../../hooks'
import { REMOTE_LABEL, type VacancyFilters as Filters, type VacancyFilterValues } from '../../lib'
import { filterFormSchema, toFormValues, type FilterFormValues } from './filterFormSchema'
import styles from './VacancyFilters.module.scss'

type Props = {
  filters: Filters
  onSubmit: (values: VacancyFilterValues) => void
}

export const VacancyFilters = ({ filters, onSubmit }: Props) => {
  const salaryErrorId = useId()
  const { data: cities = [] } = useCities()

  const { q, city, salaryFrom, remote } = filters
  // Recomputed only when a field changes, not when the page does, so typing is not interrupted.
  const values = useMemo(
    () => toFormValues({ q, city, salaryFrom, remote }),
    [q, city, salaryFrom, remote],
  )

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<FilterFormValues, unknown, VacancyFilterValues>({
    resolver: zodResolver(filterFormSchema),
    // Keeps the fields in sync with the URL, including browser back/forward navigation.
    values,
  })

  const salaryError = errors.salaryFrom?.message

  return (
    <form
      className={styles.form}
      role="search"
      aria-label="Пошук вакансій"
      noValidate
      onSubmit={(event) => void handleSubmit(onSubmit)(event)}
    >
      <Input
        icon="search"
        type="search"
        enterKeyHint="search"
        placeholder="Посада або компанія"
        aria-label="Посада або компанія"
        className={styles.search}
        {...register('q')}
      />

      <Controller
        name="city"
        control={control}
        render={({ field }) => (
          <Select aria-label="Місто" className={styles.city} {...field}>
            <option value="">Усі міста</option>
            {cities.map((option) => (
              <option key={option.id} value={String(option.id)}>
                {option.name}
              </option>
            ))}
          </Select>
        )}
      />

      <div className={styles.salary}>
        <Input
          inputMode="numeric"
          placeholder="Зарплата від"
          aria-label="Зарплата від, грн"
          aria-invalid={salaryError ? true : undefined}
          aria-describedby={salaryError ? salaryErrorId : undefined}
          {...register('salaryFrom')}
        />
        {salaryError && (
          <p id={salaryErrorId} className={styles.error}>
            {salaryError}
          </p>
        )}
      </div>

      <div className={styles.actions}>
        <Checkbox label={REMOTE_LABEL} {...register('remote')} />
        <Button type="submit">Знайти</Button>
      </div>
    </form>
  )
}
