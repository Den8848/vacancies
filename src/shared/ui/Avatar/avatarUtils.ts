// Must match the number of --color-avatar-* tokens and the tone classes in Avatar.module.scss.
export const AVATAR_TONE_COUNT = 6

const HASH_MULTIPLIER = 31
const FALLBACK_INITIAL = '?'

export const getAvatarTone = (name: string): number => {
  let hash = 0
  for (const char of name) {
    // >>> 0 keeps the hash an unsigned 32-bit integer, so it never overflows or turns negative.
    hash = (hash * HASH_MULTIPLIER + (char.codePointAt(0) ?? 0)) >>> 0
  }
  return (hash % AVATAR_TONE_COUNT) + 1
}

export const getInitial = (name: string): string => {
  const [first] = Array.from(name.trim())
  return first ? first.toLocaleUpperCase('uk') : FALLBACK_INITIAL
}
