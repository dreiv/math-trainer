import { describe, expect, it } from 'vitest'
import { NOTES } from './notes'
import { TECHNIQUES } from './techniques'

describe('NOTES', () => {
  it('has one complete entry for every technique and nothing else', () => {
    expect(Object.keys(NOTES).toSorted()).toEqual(TECHNIQUES.map((t) => t.id).toSorted())
  })

  it.each(TECHNIQUES)('$id has four plain-language notes', ({ id }) => {
    for (const text of Object.values(NOTES[id])) {
      expect(text.trim()).toBe(text)
      expect(text.length).toBeGreaterThan(20)
      expect(text).toMatch(/[.)]$/)
    }
  })
})
