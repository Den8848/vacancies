import type { Page, Route } from '@playwright/test'

// A fake address baked into the e2e build; every request to it is answered below.
export const E2E_API_BASE_URL = 'http://api.e2e.test/api'

const API_ORIGIN = new URL(E2E_API_BASE_URL).origin
const API_PATH = new URL(E2E_API_BASE_URL).pathname
const HTTP_NO_CONTENT = 204
const HTTP_NOT_FOUND = 404
const HOUR_MS = 60 * 60 * 1000

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Accept, Content-Type',
}

const cities = [
  { id: 1, name: 'Київ' },
  { id: 2, name: 'Львів' },
]

const vacancies = [
  {
    id: 1001,
    title: 'Frontend-розробник',
    company: { name: 'Студія Піксель', logo: null },
    city: cities[0],
    salary: { from: 25000, to: 35000 },
    remote: true,
    tags: ['React', 'TypeScript'],
    description: 'Шукаємо розробника в команду.\nНаставник на перші три місяці.',
    publishedAt: new Date(Date.now() - 2 * HOUR_MS).toISOString(),
    isHot: true,
    isClosed: false,
    isFavorite: false,
  },
  {
    id: 1002,
    title: 'Продавець-консультант',
    company: { name: 'Зелений Кошик', logo: null },
    city: cities[1],
    salary: null,
    remote: false,
    tags: ['Без досвіду'],
    description: 'Робота в магазині органічних продуктів.',
    publishedAt: new Date(Date.now() - 26 * HOUR_MS).toISOString(),
    isHot: false,
    isClosed: true,
    isFavorite: false,
  },
]

const json = (route: Route, body: unknown, status = 200) =>
  route.fulfill({ status, headers: CORS_HEADERS, contentType: 'application/json', json: body })

// An in-memory backend: the favorites set persists across requests within one test.
export const mockApi = async (page: Page) => {
  const favorites = new Set<number>()
  const withFavorite = (vacancy: (typeof vacancies)[number]) => ({
    ...vacancy,
    isFavorite: favorites.has(vacancy.id),
  })

  await page.route(
    (url) => url.origin === API_ORIGIN,
    async (route) => {
      const request = route.request()
      const path = new URL(request.url()).pathname.slice(API_PATH.length)
      const method = request.method()

      if (method === 'OPTIONS') {
        return route.fulfill({ status: HTTP_NO_CONTENT, headers: CORS_HEADERS })
      }

      if (method === 'GET' && path === '/cities') return json(route, cities)

      if (method === 'GET' && path === '/vacancies') {
        return json(route, {
          items: vacancies.map(withFavorite),
          total: vacancies.length,
          page: 1,
          pages: 1,
        })
      }

      const detailsMatch = /^\/vacancies\/(\d+)$/.exec(path)
      if (method === 'GET' && detailsMatch) {
        const vacancy = vacancies.find(({ id }) => id === Number(detailsMatch[1]))
        return vacancy
          ? json(route, withFavorite(vacancy))
          : json(route, { message: 'Not Found' }, HTTP_NOT_FOUND)
      }

      const favoriteMatch = /^\/favorites\/(\d+)$/.exec(path)
      if (favoriteMatch && (method === 'POST' || method === 'DELETE')) {
        const id = Number(favoriteMatch[1])
        if (method === 'POST') favorites.add(id)
        else favorites.delete(id)
        return route.fulfill({ status: HTTP_NO_CONTENT, headers: CORS_HEADERS })
      }

      return json(route, { message: `Unexpected request: ${method} ${path}` }, HTTP_NOT_FOUND)
    },
  )
}
