import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { createCity, createVacancy } from '@/test/fixtures'
import { renderWithProviders } from '@/test/renderWithProviders'

import type { Vacancy } from '../../api'
import { VacancyCard } from './VacancyCard'

const renderCard = (overrides: Partial<Vacancy> = {}) => {
  const vacancy = createVacancy(overrides)
  renderWithProviders(<VacancyCard vacancy={vacancy} />)
  return { vacancy, card: screen.getByRole('article') }
}

const normalize = (text: string | null) => text?.replace(/\s/g, ' ')

describe('VacancyCard', () => {
  it('links the title to the details page and labels the card with it', () => {
    const { vacancy, card } = renderCard({ id: 42, title: 'React-розробник' })

    expect(screen.getByRole('link', { name: 'React-розробник' })).toHaveAttribute(
      'href',
      '/vacancies/42',
    )
    expect(card).toHaveAccessibleName(vacancy.title)
  })

  it('shows the company, tags and publication time', () => {
    const publishedAt = new Date().toISOString()
    const { card } = renderCard({
      company: { name: 'Зелений Кошик', logo: null },
      tags: ['React', 'TypeScript'],
      publishedAt,
    })

    expect(within(card).getByText('Зелений Кошик')).toBeInTheDocument()
    const tags = within(card).getByRole('list', { name: 'Навички' })
    expect(
      within(tags)
        .getAllByRole('listitem')
        .map((item) => item.textContent),
    ).toEqual(['React', 'TypeScript'])
    expect(card.querySelector('time')).toHaveAttribute('dateTime', publishedAt)
  })

  it.each([
    [{ isHot: true, isClosed: false }, ['Гаряча']],
    [{ isHot: false, isClosed: true }, ['Вакансію закрито']],
    [{ isHot: true, isClosed: true }, ['Гаряча', 'Вакансію закрито']],
  ])('renders badges for %o', (flags, badges) => {
    renderCard(flags)
    badges.forEach((badge) => expect(screen.getByText(badge)).toBeInTheDocument())
  })

  it('renders no badges for a regular vacancy', () => {
    renderCard({ isHot: false, isClosed: false })
    expect(screen.queryByText('Гаряча')).not.toBeInTheDocument()
    expect(screen.queryByText('Вакансію закрито')).not.toBeInTheDocument()
  })

  it.each([
    [{ city: createCity({ name: 'Київ' }), remote: true }, 'Київ · Віддалено'],
    [{ city: createCity({ name: 'Львів' }), remote: false }, 'Львів'],
    [{ city: null, remote: true }, 'Віддалено'],
  ])('renders the location for %o', (location, expected) => {
    renderCard(location)
    expect(screen.getByText(expected)).toBeInTheDocument()
  })

  it('hides the location when there is neither a city nor remote work', () => {
    const { card } = renderCard({ city: null, remote: false })
    expect(within(card).queryByText(/Віддалено/)).not.toBeInTheDocument()
  })

  it.each([
    [{ from: 25000, to: 35000 }, '25 000 – 35 000 грн'],
    [{ from: 28000 }, 'від 28 000 грн'],
    [{ to: 30000 }, 'до 30 000 грн'],
  ])('renders the salary %o', (salary, expected) => {
    const { card } = renderCard({ salary })
    const salaryText = within(card).getByText((_, element) =>
      Boolean(element?.tagName === 'P' && normalize(element.textContent) === expected),
    )
    expect(salaryText).toBeInTheDocument()
  })

  it('hides the salary when it is not specified', () => {
    const { card } = renderCard({ salary: null })
    expect(within(card).queryByText(/грн/)).not.toBeInTheDocument()
  })
})
