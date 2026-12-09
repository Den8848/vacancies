import { z } from 'zod'

// Passed to the details page so the back link restores the list with the same filters.
export type VacancyLinkState = {
  search: string
}

const linkStateSchema = z.object({
  search: z.string().regex(/^(\?.*)?$/),
})

// Location state is untrusted (it survives reloads and can be anything), so it is validated.
export const getBackSearch = (state: unknown): string => {
  const parsed = linkStateSchema.safeParse(state)
  return parsed.success ? parsed.data.search : ''
}
