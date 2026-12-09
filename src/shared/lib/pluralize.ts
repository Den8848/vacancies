import { LOCALE } from './locale'

export type PluralForms = {
  one: string
  few: string
  many: string
}

const pluralRules = new Intl.PluralRules(LOCALE)

export const pluralize = (count: number, forms: PluralForms): string => {
  switch (pluralRules.select(count)) {
    case 'one':
      return forms.one
    // Ukrainian uses "other" only for fractions, which take the same form as "few": «1,5 вакансії».
    case 'few':
    case 'other':
      return forms.few
    default:
      return forms.many
  }
}
