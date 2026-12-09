import { z } from 'zod'

export const citySchema = z.object({
  id: z.number().int(),
  name: z.string(),
})

export const salarySchema = z.object({
  from: z.number().optional(),
  to: z.number().optional(),
})

export const vacancySchema = z.object({
  id: z.number().int(),
  title: z.string(),
  company: z.object({
    name: z.string(),
    logo: z.string().nullable(),
  }),
  city: citySchema.nullable(),
  salary: salarySchema.nullable(),
  remote: z.boolean(),
  tags: z.array(z.string()),
  description: z.string(),
  publishedAt: z.iso.datetime(),
  isHot: z.boolean(),
  isClosed: z.boolean(),
  isFavorite: z.boolean(),
})

export const vacanciesPageSchema = z.object({
  items: z.array(vacancySchema),
  total: z.number().int().nonnegative(),
  page: z.number().int().positive(),
  pages: z.number().int().nonnegative(),
})

export const citiesSchema = z.array(citySchema)

export type City = z.infer<typeof citySchema>
export type Salary = z.infer<typeof salarySchema>
export type Vacancy = z.infer<typeof vacancySchema>
export type VacanciesPage = z.infer<typeof vacanciesPageSchema>
