import { z } from 'zod'

import type { VacancyFilterValues } from '../../lib'

const DIGITS_ONLY = /^\d+$/

export const filterFormSchema = z
  .object({
    q: z.string(),
    city: z.string(),
    salaryFrom: z
      .string()
      .trim()
      .refine(
        (value) => value === '' || (DIGITS_ONLY.test(value) && Number.isSafeInteger(Number(value))),
        {
          error: 'Вкажіть ціле число від 0',
        },
      ),
    remote: z.boolean(),
  })
  .transform(({ q, city, salaryFrom, remote }): VacancyFilterValues => ({
    q: q.trim(),
    city: city === '' ? null : Number(city),
    salaryFrom: salaryFrom === '' ? null : Number(salaryFrom),
    remote,
  }))

export type FilterFormValues = z.input<typeof filterFormSchema>

export const toFormValues = ({
  q,
  city,
  salaryFrom,
  remote,
}: VacancyFilterValues): FilterFormValues => ({
  q,
  city: city === null ? '' : String(city),
  salaryFrom: salaryFrom === null ? '' : String(salaryFrom),
  remote,
})
