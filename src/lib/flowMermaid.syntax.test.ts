import mermaid from 'mermaid'
import { describe, expect, it } from 'vitest'
import { DIAGNOSTIC } from '@/domain/diagnostic'
import { GENERATORS } from '@/domain/generators'
import { makeRng } from '@/domain/rng'
import { TECHNIQUES } from '@/domain/techniques'
import { flowToMermaid } from './flowMermaid'

const SEEDS = 4

describe('flowToMermaid on every problem', () => {
  it('writes source that Mermaid parses, for the diagnostic', async () => {
    for (const problem of DIAGNOSTIC) {
      await expect(mermaid.parse(flowToMermaid(problem.walkthrough.flow))).resolves.toBeTruthy()
    }
  })

  it.each(TECHNIQUES)('writes source that Mermaid parses for $id', async ({ id, minLevel }) => {
    for (const level of ([1, 2, 3, 4, 5] as const).filter((l) => l >= minLevel)) {
      for (let seed = 0; seed < SEEDS; seed++) {
        for (const decoy of [false, true]) {
          const { walkthrough } = GENERATORS[id]({ rng: makeRng(seed), level, decoy })
          const source = flowToMermaid(walkthrough.flow)
          await expect(mermaid.parse(source), source).resolves.toBeTruthy()
        }
      }
    }
  })
})
