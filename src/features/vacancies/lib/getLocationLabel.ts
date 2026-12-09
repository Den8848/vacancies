import type { City } from '../api'

export const REMOTE_LABEL = 'Віддалено'
const SEPARATOR = ' · '

export const getLocationLabel = (city: City | null, remote: boolean): string | null => {
  const parts = [city?.name, remote ? REMOTE_LABEL : undefined].filter((part): part is string =>
    Boolean(part),
  )
  return parts.length > 0 ? parts.join(SEPARATOR) : null
}
