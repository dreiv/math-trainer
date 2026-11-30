import { describe, expect, it } from 'vitest'
import { siblingExample } from './example'
import { DIAGNOSTIC } from './diagnostic'
import { TECHNIQUES } from './techniques'

describe('siblingExample', () => {
  it.each(TECHNIQUES)(
    'gives $id a different example, the same one every time',
    ({ id, minLevel }) => {
      const problem = { techniqueId: id, level: minLevel, prompt: 'the problem on screen' }
      const example = siblingExample(problem)
      expect(example).toEqual(siblingExample(problem))
      expect(example.prompt).not.toBe(problem.prompt)
      expect(example.worked.length).toBeGreaterThanOrEqual(2)
      expect(example.answer).not.toBe('')
    },
  )

  it('never repeats the problem it is explaining', () => {
    for (const problem of DIAGNOSTIC) {
      expect(siblingExample(problem).prompt).not.toBe(problem.prompt)
    }
  })

  it('lifts a level below the technique minimum', () => {
    const example = siblingExample({ techniqueId: 'mul.near-base', level: 1, prompt: 'x' })
    expect(example.worked.length).toBeGreaterThan(1)
  })
})
