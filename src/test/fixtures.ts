import type { City, VacanciesPage, Vacancy } from '@/features/vacancies'

const PAGE_SIZE = 10
let nextId = 1

export const createCity = (overrides: Partial<City> = {}): City => ({
  id: 1,
  name: 'Київ',
  ...overrides,
})

export const createVacancy = (overrides: Partial<Vacancy> = {}): Vacancy => {
  const id = overrides.id ?? nextId++

  return {
    id,
    title: `Frontend-розробник ${id}`,
    company: { name: 'Студія Піксель', logo: null },
    city: createCity(),
    salary: { from: 25000, to: 35000 },
    remote: false,
    tags: ['React', 'TypeScript'],
    description: 'Перший абзац опису.\nДругий абзац опису.',
    publishedAt: new Date().toISOString(),
    isHot: false,
    isClosed: false,
    isFavorite: false,
    ...overrides,
  }
}

export const createVacanciesPage = (
  items: Vacancy[],
  overrides: Partial<Omit<VacanciesPage, 'items'>> = {},
): VacanciesPage => {
  const total = overrides.total ?? items.length

  return {
    items,
    total,
    page: 1,
    pages: Math.ceil(total / PAGE_SIZE),
    ...overrides,
  }
}
