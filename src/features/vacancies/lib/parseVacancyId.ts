const DIGITS_ONLY = /^\d+$/

export const parseVacancyId = (param: string | undefined): number | null => {
  if (!param || !DIGITS_ONLY.test(param)) return null
  const id = Number(param)
  return Number.isSafeInteger(id) && id > 0 ? id : null
}
