export const ROUTES = {
  home: '/',
  vacancy: (id: number | string) => `/vacancies/${id}`,
} as const

export const ROUTE_PATTERNS = {
  vacancy: '/vacancies/:id',
} as const
