import { expect, test } from '@playwright/test'

import { mockApi } from './mockApi'

test.beforeEach(async ({ page }) => {
  await mockApi(page)
})

test('opens a vacancy from the filtered list, saves it and returns with the filters kept', async ({
  page,
}) => {
  await page.goto('/?q=react')

  const search = page.getByRole('searchbox', { name: 'Посада або компанія' })
  await expect(page.getByRole('heading', { level: 1, name: 'Знайдено 2 вакансії' })).toBeVisible()
  await expect(search).toHaveValue('react')

  // The details page is a separate chunk, loaded only when it is needed.
  const detailsChunk = page.waitForResponse(/VacancyDetailsPage-[\w-]+\.js$/)
  await page.getByRole('link', { name: 'Frontend-розробник' }).click()
  await detailsChunk

  await expect(page).toHaveURL(/\/vacancies\/1001$/)
  await expect(page.getByRole('heading', { level: 1, name: 'Frontend-розробник' })).toBeVisible()
  await expect(page.getByRole('heading', { level: 2, name: 'Опис вакансії' })).toBeVisible()
  await expect(page).toHaveTitle('Frontend-розробник — Вакансії')

  await page.getByRole('button', { name: 'Зберегти' }).click()
  await expect(page.getByRole('button', { name: 'Збережено' })).toHaveAttribute(
    'aria-pressed',
    'true',
  )

  await page.getByRole('link', { name: 'До списку вакансій' }).click()

  await expect(page).toHaveURL(/\/\?q=react$/)
  await expect(search).toHaveValue('react')
  await expect(
    page.getByRole('button', { name: 'Зберегти вакансію «Frontend-розробник»' }),
  ).toHaveAttribute('aria-pressed', 'true')
})

test('serves the details page on a direct visit and a reload', async ({ page }) => {
  await page.goto('/vacancies/1002')

  const heading = page.getByRole('heading', { level: 1, name: 'Продавець-консультант' })
  await expect(heading).toBeVisible()
  await expect(page.getByText('Вакансію закрито')).toBeVisible()

  await page.reload()

  await expect(heading).toBeVisible()
  await expect(page.getByRole('link', { name: 'До списку вакансій' })).toHaveAttribute('href', '/')
})

test('shows the not found screen for an unknown vacancy', async ({ page }) => {
  await page.goto('/vacancies/999999')

  await expect(page.getByRole('heading', { level: 1, name: 'Вакансію не знайдено' })).toBeVisible()
})

// Layout is invisible to jsdom; these bounds guard against regressions that broke it once:
// a collapsed search field and a card grid that squeezed the title into a one-letter column.
const MIN_MOBILE_TITLE_WIDTH = 120
const MIN_CONTROL_HEIGHT = 40

test('keeps the mobile list layout intact', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'Mobile layout only')
  await page.goto('/')

  const title = page.getByRole('link', { name: 'Frontend-розробник' })
  const search = page.getByRole('searchbox', { name: 'Посада або компанія' })
  await expect(title).toBeVisible()

  expect((await title.boundingBox())?.width).toBeGreaterThan(MIN_MOBILE_TITLE_WIDTH)
  expect((await search.boundingBox())?.height).toBeGreaterThanOrEqual(MIN_CONTROL_HEIGHT)
})
