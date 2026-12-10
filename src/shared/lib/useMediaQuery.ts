import { useCallback, useSyncExternalStore } from 'react'

// matchMedia is missing in some non-browser environments (e.g. jsdom in tests).
const supportsMatchMedia = () => typeof window.matchMedia === 'function'

export const useMediaQuery = (query: string): boolean => {
  const subscribe = useCallback(
    (onChange: () => void) => {
      if (!supportsMatchMedia()) return () => undefined
      const mediaQueryList = window.matchMedia(query)
      mediaQueryList.addEventListener('change', onChange)
      return () => mediaQueryList.removeEventListener('change', onChange)
    },
    [query],
  )

  const getSnapshot = () => supportsMatchMedia() && window.matchMedia(query).matches

  return useSyncExternalStore(subscribe, getSnapshot)
}
