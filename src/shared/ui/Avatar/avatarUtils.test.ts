import { describe, expect, it } from 'vitest'

import { AVATAR_TONE_COUNT, getAvatarTone, getInitial } from './avatarUtils'

describe('getAvatarTone', () => {
  it('is deterministic for the same name', () => {
    expect(getAvatarTone('Нова Пошта')).toBe(getAvatarTone('Нова Пошта'))
  })

  it('stays within the palette', () => {
    const names = ['A', 'Monobank', 'Нова Пошта', 'Rozetka', 'SoftServe', 'Grammarly', '']
    names.forEach((name) => {
      const tone = getAvatarTone(name)
      expect(tone).toBeGreaterThanOrEqual(1)
      expect(tone).toBeLessThanOrEqual(AVATAR_TONE_COUNT)
    })
  })
})

describe('getInitial', () => {
  it('returns the uppercased first letter', () => {
    expect(getInitial('  монобанк')).toBe('М')
  })

  it('falls back for an empty name', () => {
    expect(getInitial('   ')).toBe('?')
  })
})
