import { screen, waitFor, within } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'

import { createCity, createVacanciesPage, createVacancy } from '@/test/fixtures'
import { apiUrl } from '@/test/handlers'
import { renderWithProviders } from '@/test/renderWithProviders'
import { server } from '@/test/server'

import type { Vacancy } from '@/features/vacancies'

const HTTP_NOT_FOUND = 404
const HTTP_SERVER_ERROR = 500

const mockVacancy = (vacancy: Vacancy) => {
  let requests = 0
  server.use(
    http.get(apiUrl('/vacancies/:id'), () => {
      requests += 1
      return HttpResponse.json(vacancy)
    }),
  )
  return { getRequests: () => requests }
}

const getFact = (term: string) => {
  const dt = screen.getByText(term, { selector: 'dt' })
  return dt.nextElementSibling?.textContent?.replace(/\s/g, ' ')
}

describe('VacancyDetailsPage', () => {
  it('renders the vacancy details', async () => {
    mockVacancy(
      createVacancy({
        id: 1001,
        title: 'Frontend-розробник',
        company: { name: 'Студія Піксель', logo: null },
        city: createCity({ name: 'Київ' }),
        remote: true,
        salary: { from: 25000, to: 35000 },
        tags: ['HTML', 'CSS'],
        description: 'Шукаємо розробника.\nНаставник на три місяці.',
        publishedAt: new Date(2026, 10, 28, 12).toISOString(),
        isHot: true,
      }),
    )
    renderWithProviders(undefined, { route: '/vacancies/1001' })

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Frontend-розробник' }),
    ).toBeInTheDocument()
    expect(document.title).toBe('Frontend-розробник — Вакансії')
    expect(screen.getByText('Студія Піксель')).toBeInTheDocument()
    expect(screen.getByText('Гаряча')).toBeInTheDocument()

    expect(getFact('Місто')).toBe('Київ · Віддалено')
    expect(getFact('Зарплата')).toBe('25 000 – 35 000 грн')
    expect(getFact('Опубліковано')).toBe('28 листопада 2026')

    const tags = screen.getByRole('list', { name: 'Навички' })
    expect(within(tags).getAllByRole('listitem')).toHaveLength(2)

    const description = screen.getByRole('region', { name: 'Опис вакансії' })
    expect(
      within(description)
        .getAllByText(/./, { selector: 'p' })
        .map((p) => p.textContent),
    ).toEqual(['Шукаємо розробника.', 'Наставник на три місяці.'])
  })

  it('omits the city and salary facts when they are missing', async () => {
    mockVacancy(createVacancy({ id: 7, city: null, remote: false, salary: null }))
    renderWithProviders(undefined, { route: '/vacancies/7' })

    await screen.findByRole('heading', { level: 1 })
    expect(screen.queryByText('Місто', { selector: 'dt' })).not.toBeInTheDocument()
    expect(screen.queryByText('Зарплата', { selector: 'dt' })).not.toBeInTheDocument()
    expect(screen.getByText('Опубліковано', { selector: 'dt' })).toBeInTheDocument()
  })

  it('goes back to the list with the previous filters', async () => {
    const vacancy = createVacancy({ id: 5, title: 'Дизайнер' })
    server.use(
      http.get(apiUrl('/vacancies'), () => HttpResponse.json(createVacanciesPage([vacancy]))),
    )
    mockVacancy(vacancy)
    const { user, router } = renderWithProviders(undefined, { route: '/?q=design&page=2' })

    await user.click(await screen.findByRole('link', { name: 'Дизайнер' }))
    expect(router.state.location.pathname).toBe('/vacancies/5')
    await waitFor(() => expect(screen.getByRole('main')).toHaveFocus())

    const backLink = await screen.findByRole('link', { name: 'До списку вакансій' })
    expect(backLink).toHaveAttribute('href', '/?q=design&page=2')

    await user.click(backLink)

    expect(router.state.location.search).toBe('?q=design&page=2')
    expect(await screen.findByRole('searchbox', { name: 'Посада або компанія' })).toHaveValue(
      'design',
    )
  })

  it('links back to the unfiltered list on a direct visit', async () => {
    mockVacancy(createVacancy({ id: 3 }))
    renderWithProviders(undefined, { route: '/vacancies/3' })

    expect(await screen.findByRole('link', { name: 'До списку вакансій' })).toHaveAttribute(
      'href',
      '/',
    )
  })

  it('shows the not found screen for a 404', async () => {
    server.use(
      http.get(apiUrl('/vacancies/:id'), () =>
        HttpResponse.json({ message: 'Not Found' }, { status: HTTP_NOT_FOUND }),
      ),
    )
    renderWithProviders(undefined, { route: '/vacancies/999999' })

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Вакансію не знайдено' }),
    ).toBeInTheDocument()
    expect(document.title).toBe('Вакансію не знайдено — Вакансії')
    expect(screen.getByRole('link', { name: 'До списку вакансій' })).toBeInTheDocument()
  })

  it('treats a malformed id as not found without requesting it', async () => {
    const { getRequests } = mockVacancy(createVacancy())
    renderWithProviders(undefined, { route: '/vacancies/abc' })

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Вакансію не знайдено' }),
    ).toBeInTheDocument()
    expect(getRequests()).toBe(0)
  })

  it('shows an error and retries', async () => {
    let attempt = 0
    server.use(
      http.get(apiUrl('/vacancies/:id'), () => {
        attempt += 1
        return attempt === 1
          ? HttpResponse.json({ message: 'Internal error' }, { status: HTTP_SERVER_ERROR })
          : HttpResponse.json(createVacancy({ id: 8, title: 'Аналітик' }))
      }),
    )
    const { user } = renderWithProviders(undefined, { route: '/vacancies/8' })

    const alert = await screen.findByRole('alert')
    await user.click(within(alert).getByRole('button', { name: 'Спробувати ще' }))

    expect(await screen.findByRole('heading', { level: 1, name: 'Аналітик' })).toBeInTheDocument()
    await waitFor(() => expect(screen.queryByRole('alert')).not.toBeInTheDocument())
  })
})
