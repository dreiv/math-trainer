import { describe, expect, it } from 'vitest'
import { sectionNumber } from '@/domain/guide'
import { TECHNIQUES } from '@/domain/techniques'
import { guideSectionId } from './guide'

describe('guideSectionId', () => {
  it('gives the id the Guide page uses for a section heading', () => {
    expect(guideSectionId('5.2')).toMatch(/^5-2-/)
  })

  it('finds a section for every technique', () => {
    for (const technique of TECHNIQUES) {
      expect(guideSectionId(sectionNumber(technique.guideSection)), technique.id).not.toBeNull()
    }
  })

  it('does not mistake 5.1 for 5.10, and says so when there is no such section', () => {
    expect(guideSectionId('5.1')).not.toBe(guideSectionId('5.10'))
    expect(guideSectionId('99.9')).toBeNull()
  })
})
