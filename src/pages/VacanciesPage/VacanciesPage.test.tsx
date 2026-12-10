import { screen, waitFor, within } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'

import { createVacanciesPage, createVacancy } from '@/test/fixtures'
import { apiUrl } from '@/test/handlers'
import { renderWithProviders } from '@/test/renderWithProviders'
import { server } from '@/test/server'

const HTTP_SERVER_ERROR = 500

// Records the query string of every list request and answers with the given page.
const mockVacancies = (respond: (url: URL) => Response) => {
  const requests: URLSearchParams[] = []
  server.use(
    http.get(apiUrl('/vacancies'), ({ request }) => {
      const url = new URL(request.url)
      requests.push(url.searchParams)
      return respond(url)
    }),
  )
  return requests
}

const listPage = (count: number, overrides = {}) =>
  HttpResponse.json(
    createVacanciesPage(
      Array.from({ length: count }, () => createVacancy()),
      overrides,
    ),
  )

describe('VacanciesPage', () => {
  it('renders the list with a pluralized heading', async () => {
    mockVacancies(() => listPage(3))
    renderWithProviders(undefined, { route: '/' })

    expect(screen.getByText('Завантаження вакансій…')).toBeInTheDocument()
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Знайдено 3 вакансії' }),
    ).toBeInTheDocument()
    expect(screen.getAllByRole('article')).toHaveLength(3)
    expect(document.title).toBe('Вакансії')
    expect(
      screen.getByText('Знайдено 3 вакансії', { selector: '[role="status"]' }),
    ).toBeInTheDocument()
  })

  it('applies filters on submit and reflects them in the URL and the request', async () => {
    const requests = mockVacancies(() => listPage(1))
    const { user, router } = renderWithProviders(undefined, { route: '/' })
    await screen.findAllByRole('article')

    await user.type(screen.getByRole('searchbox', { name: 'Посада або компанія' }), 'react')
    await screen.findByRole('option', { name: 'Львів' })
    await user.selectOptions(screen.getByRole('combobox', { name: 'Місто' }), 'Львів')
    await user.type(screen.getByRole('textbox', { name: 'Зарплата від, грн' }), '30000')
    await user.click(screen.getByRole('checkbox', { name: 'Віддалено' }))

    expect(requests).toHaveLength(1)
    await user.click(screen.getByRole('button', { name: 'Знайти' }))

    expect(router.state.location.search).toBe('?q=react&city=2&salaryFrom=30000&remote=1')
    await waitFor(() => expect(requests).toHaveLength(2))
    expect(Object.fromEntries(requests.at(-1) ?? [])).toEqual({
      q: 'react',
      city: '2',
      salaryFrom: '30000',
      remote: '1',
      page: '1',
    })
  })

  it('submits the search with Enter', async () => {
    mockVacancies(() => listPage(1))
    const { user, router } = renderWithProviders(undefined, { route: '/?page=2' })

    await user.type(screen.getByRole('searchbox', { name: 'Посада або компанія' }), 'design{Enter}')

    expect(router.state.location.search).toBe('?q=design')
  })

  it('rejects a non-integer salary without touching the URL', async () => {
    mockVacancies(() => listPage(1))
    const { user, router } = renderWithProviders(undefined, { route: '/' })

    const salary = screen.getByRole('textbox', { name: 'Зарплата від, грн' })
    await user.type(salary, '12.5')
    await user.click(screen.getByRole('button', { name: 'Знайти' }))

    expect(await screen.findByText('Вкажіть ціле число від 0')).toBeInTheDocument()
    expect(salary).toHaveAttribute('aria-invalid', 'true')
    expect(salary).toHaveAccessibleDescription('Вкажіть ціле число від 0')
    expect(router.state.location.search).toBe('')
  })

  it('prefills the form from the URL and follows browser history', async () => {
    mockVacancies(() => listPage(1))
    const { user, router } = renderWithProviders(undefined, { route: '/?q=react&remote=1' })

    const search = screen.getByRole('searchbox', { name: 'Посада або компанія' })
    expect(search).toHaveValue('react')
    expect(screen.getByRole('checkbox', { name: 'Віддалено' })).toBeChecked()

    await user.clear(search)
    await user.type(search, 'vue{Enter}')
    expect(router.state.location.search).toBe('?q=vue&remote=1')

    const { key } = router.state.location
    await user.click(screen.getByRole('button', { name: 'Знайти' }))
    expect(router.state.location.key).toBe(key)

    await router.navigate(-1)
    await waitFor(() => expect(search).toHaveValue('react'))
  })

  it('selects the city from the URL once cities are loaded', async () => {
    mockVacancies(() => listPage(1))
    renderWithProviders(undefined, { route: '/?city=2' })

    await screen.findByRole('option', { name: 'Львів' })
    expect(screen.getByRole('combobox', { name: 'Місто' })).toHaveDisplayValue('Львів')
  })

  it('shows the empty state and resets the filters', async () => {
    mockVacancies((url) => (url.searchParams.has('q') ? listPage(0) : listPage(2)))
    const { user, router } = renderWithProviders(undefined, { route: '/?q=nothing' })

    expect(await screen.findByRole('heading', { name: 'Нічого не знайдено' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Знайдено 0 вакансій')

    await user.click(screen.getByRole('button', { name: 'Скинути фільтри' }))

    expect(router.state.location.search).toBe('')
    expect(await screen.findAllByRole('article')).toHaveLength(2)
    expect(screen.getByRole('searchbox', { name: 'Посада або компанія' })).toHaveValue('')
  })

  it('offers to go back to the first page when the page is past the end', async () => {
    mockVacancies((url) =>
      url.searchParams.get('page') === '9'
        ? HttpResponse.json(createVacanciesPage([], { total: 12, page: 9, pages: 2 }))
        : listPage(2),
    )
    const { user, router } = renderWithProviders(undefined, { route: '/?page=9' })

    await user.click(await screen.findByRole('button', { name: 'До першої сторінки' }))

    expect(router.state.location.search).toBe('')
  })

  it('shows an error and retries', async () => {
    let attempt = 0
    mockVacancies(() => {
      attempt += 1
      return attempt === 1
        ? HttpResponse.json({ message: 'Internal error' }, { status: HTTP_SERVER_ERROR })
        : listPage(2)
    })
    const { user } = renderWithProviders(undefined, { route: '/' })

    const alert = await screen.findByRole('alert')
    expect(within(alert).getByText('Не вдалося завантажити вакансії')).toBeInTheDocument()
    expect(within(alert).getByText(/Сервіс тимчасово недоступний/)).toBeInTheDocument()
    expect(within(alert).queryByRole('button', { name: 'Скинути фільтри' })).not.toBeInTheDocument()

    await user.click(within(alert).getByRole('button', { name: 'Спробувати ще' }))

    expect(await screen.findAllByRole('article')).toHaveLength(2)
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('suggests checking the connection when the request fails on the network', async () => {
    mockVacancies(() => HttpResponse.error())
    renderWithProviders(undefined, { route: '/' })

    const alert = await screen.findByRole('alert')
    expect(within(alert).getByText(/Перевірте з'єднання з інтернетом/)).toBeInTheDocument()
    expect(within(alert).getByRole('button', { name: 'Спробувати ще' })).toBeInTheDocument()
  })

  it('offers to reset filters when the API rejects them', async () => {
    mockVacancies((url) =>
      url.searchParams.has('city')
        ? HttpResponse.json({ errors: { city: 'Невідоме місто' } }, { status: 422 })
        : listPage(1),
    )
    const { user, router } = renderWithProviders(undefined, { route: '/?city=999' })

    const alert = await screen.findByRole('alert')
    expect(within(alert).getByText(/Фільтри містять некоректні значення/)).toBeInTheDocument()
    expect(within(alert).queryByRole('button', { name: 'Спробувати ще' })).not.toBeInTheDocument()

    await user.click(within(alert).getByRole('button', { name: 'Скинути фільтри' }))

    expect(router.state.location.search).toBe('')
    expect(await screen.findAllByRole('article')).toHaveLength(1)
  })

  it('paginates and keeps the filters', async () => {
    const requests = mockVacancies((url) =>
      listPage(10, { total: 25, page: Number(url.searchParams.get('page')), pages: 3 }),
    )
    const { user, router } = renderWithProviders(undefined, { route: '/?q=react' })

    await screen.findAllByRole('article')
    await user.click(screen.getByRole('button', { name: 'Сторінка 2' }))

    expect(router.state.location.search).toBe('?q=react&page=2')
    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Сторінка 2' })).toHaveAttribute(
        'aria-current',
        'page',
      ),
    )
    expect(requests.at(-1)?.get('page')).toBe('2')
    expect(screen.getByRole('heading', { level: 1 })).toHaveFocus()
    expect(requests.at(-1)?.get('q')).toBe('react')
  })

  it('hides pagination when everything fits on one page', async () => {
    mockVacancies(() => listPage(3))
    renderWithProviders(undefined, { route: '/' })

    await screen.findAllByRole('article')
    expect(screen.queryByRole('navigation', { name: 'Пагінація' })).not.toBeInTheDocument()
  })
})
