import { formatAnswer } from './format'
import { GENERATORS } from './generators'
import { makeRng } from './rng'
import { TECHNIQUES } from './techniques'
import type { Problem } from './types'

/** Another problem of the same technique, shown as a second worked example. */
export interface Example {
  prompt: string
  worked: string[]
  answer: string
}

/** A small hash of the text, so the same problem always gets the same example. */
function seedOf(text: string): number {
  let h = 2166136261
  for (const ch of text) h = Math.imul(h ^ (ch.codePointAt(0) ?? 0), 16777619)
  return h >>> 0
}

/**
 * A different problem of the same technique with the shortcut fitting, picked from the problem
 * itself so that the panel shows the same example every time it is drawn.
 */
export function siblingExample(
  problem: Pick<Problem, 'techniqueId' | 'level' | 'prompt'>,
): Example {
  const minLevel = TECHNIQUES.find((t) => t.id === problem.techniqueId)?.minLevel ?? 1
  const level = Math.max(problem.level, minLevel) as Problem['level']
  const seed = seedOf(`${problem.techniqueId}|${problem.prompt}`)
  for (let i = 0; ; i++) {
    const body = GENERATORS[problem.techniqueId]({ rng: makeRng(seed + i), level, decoy: false })
    if (body.prompt !== problem.prompt || i >= 50) {
      return {
        prompt: body.prompt,
        worked: body.walkthrough.worked,
        answer: formatAnswer(body.answer),
      }
    }
  }
}
