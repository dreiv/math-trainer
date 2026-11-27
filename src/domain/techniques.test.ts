import { describe, expect, it } from 'vitest'
import { TECHNIQUES } from './techniques'

const countFamily = (family: string) => TECHNIQUES.filter((t) => t.family === family).length

describe('TECHNIQUES', () => {
  it('has 33 techniques with unique ids', () => {
    const ids = TECHNIQUES.map((t) => t.id)
    expect(ids).toHaveLength(33)
    expect(new Set(ids).size).toBe(33)
  })

  it('has the expected number of techniques per family', () => {
    expect(countFamily('add')).toBe(5)
    expect(countFamily('sub')).toBe(5)
    expect(countFamily('mul')).toBe(8)
    expect(countFamily('div')).toBe(6)
    expect(countFamily('pct')).toBe(2)
    expect(countFamily('root')).toBe(7)
  })

  it('prefixes every id with its family', () => {
    for (const t of TECHNIQUES) expect(t.id.startsWith(`${t.family}.`)).toBe(true)
  })

  it('has a title, a guide section and a level from 1 to 5 for every technique', () => {
    for (const t of TECHNIQUES) {
      expect(t.title.length).toBeGreaterThan(0)
      expect(t.guideSection).toMatch(/^\d+\.\d+ \S/)
      expect(t.minLevel).toBeGreaterThanOrEqual(1)
      expect(t.minLevel).toBeLessThanOrEqual(5)
    }
  })

  it('keeps guide section strings exactly as in the spec', () => {
    const byId = new Map<string, string>(TECHNIQUES.map((t) => [t.id, t.guideSection]))
    expect(byId.get('add.place-value')).toBe('5.1 Place-value decomposition')
    expect(byId.get('root.newton')).toBe("9.5 Newton's refinement")
    expect(byId.get('root.cube-perfect')).toBe('9.10 Perfect cubes')
    expect(byId.get('root.cube-estimate')).toBe('9.9 Cube roots')
  })
})
