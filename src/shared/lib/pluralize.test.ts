import { describe, expect, it } from 'vitest'

import { pluralize } from './pluralize'

const forms = { one: 'вакансія', few: 'вакансії', many: 'вакансій' }

describe('pluralize', () => {
  it.each([
    [1, 'вакансія'],
    [21, 'вакансія'],
    [101, 'вакансія'],
    [2, 'вакансії'],
    [4, 'вакансії'],
    [22, 'вакансії'],
    [0, 'вакансій'],
    [5, 'вакансій'],
    [11, 'вакансій'],
    [12, 'вакансій'],
    [14, 'вакансій'],
    [25, 'вакансій'],
    [111, 'вакансій'],
  ])('%i → %s', (count, expected) => {
    expect(pluralize(count, forms)).toBe(expected)
  })

  it('uses the "few" form for fractions', () => {
    expect(pluralize(1.5, forms)).toBe('вакансії')
  })
})
