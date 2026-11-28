import { describe, expect, it } from 'vitest'
import guideSource from '../../docs/mental_arithmetic_guide.md?raw'
import { DIAGRAM_CAPTIONS, parseGuide, sectionNumber, techniqueGuide } from './guide'
import { TECHNIQUES } from './techniques'
import type { TechniqueId } from './types'

const SAMPLE = [
  '## 5. Addition',
  '',
  '### 5.1 First: with a colon',
  '',
  'Body of the first.',
  '',
  '```mermaid {preview="true"}',
  '# looks like a heading',
  'flowchart LR',
  '    A --> B',
  '```',
  '',
  'After the diagram.',
  '',
  '---',
  '',
  '### Unnumbered',
  '',
  'Ignored.',
  '',
  '### 5.2 Second',
  '',
  'Body of the second.',
].join('\n')

const guide = parseGuide(guideSource)

describe('parseGuide', () => {
  it('splits numbered sections and skips the others', () => {
    const sections = parseGuide(SAMPLE)
    expect([...sections.keys()]).toEqual(['5.1', '5.2'])
    expect(sections.get('5.1')?.heading).toBe('First: with a colon')
    expect(sections.get('5.2')?.body).toBe('Body of the second.')
  })

  it('moves Mermaid blocks out of the body and drops the closing rule', () => {
    const first = parseGuide(SAMPLE).get('5.1')
    expect(first?.body).toBe('Body of the first.\n\nAfter the diagram.')
    expect(first?.diagrams).toEqual(['# looks like a heading\nflowchart LR\n    A --> B'])
  })

  it('reads Windows line endings', () => {
    expect(parseGuide(SAMPLE.replaceAll('\n', '\r\n')).get('5.2')?.body).toBe('Body of the second.')
  })
})

describe('sectionNumber', () => {
  it('takes the number from a guideSection', () => {
    expect(sectionNumber('5.2 Compensation')).toBe('5.2')
    expect(sectionNumber('9.10 Perfect cubes')).toBe('9.10')
    expect(sectionNumber('Compensation')).toBe('')
  })
})

describe('the guide', () => {
  it('has a section for every technique', () => {
    for (const t of TECHNIQUES) expect(guide.has(sectionNumber(t.guideSection)), t.id).toBe(true)
  })

  it('leaves no code fence in any body', () => {
    for (const section of guide.values()) expect(section.body, section.number).not.toContain('```')
  })

  it('holds a diagram in every section that DIAGRAM_CAPTIONS names', () => {
    for (const number of Object.keys(DIAGRAM_CAPTIONS)) {
      expect(guide.get(number)?.diagrams.length, number).toBeGreaterThan(0)
    }
  })
})

describe('techniqueGuide', () => {
  it('gives every technique its text and a diagram', () => {
    for (const t of TECHNIQUES) {
      const found = techniqueGuide(guide, t.id)
      expect(found?.body.length, t.id).toBeGreaterThan(0)
      expect(found?.diagram?.sources.length, t.id).toBeGreaterThan(0)
    }
  })

  it('names the section the text comes from', () => {
    expect(techniqueGuide(guide, 'add.round-compensate')).toMatchObject({
      number: '5.2',
      heading: 'Compensation: round one term, then undo the change',
    })
  })

  it('picks the diagram that explains the technique', () => {
    const caption = (id: TechniqueId) => techniqueGuide(guide, id)?.diagram?.caption
    expect(caption('sub.gap-count')).toBe(DIAGRAM_CAPTIONS['6.4'])
    expect(caption('add.transfer')).toBe(DIAGRAM_CAPTIONS['5.5'])
    expect(caption('mul.double-halve')).toBe(DIAGRAM_CAPTIONS['7.8'])
    expect(caption('div.remainder')).toBe(DIAGRAM_CAPTIONS['8.8'])
    expect(caption('root.newton')).toBe(DIAGRAM_CAPTIONS['9.5'])
    expect(caption('pct.of')).toBe(DIAGRAM_CAPTIONS['3.4'])
  })

  it('does not draw the square-root diagram for cube roots', () => {
    expect(techniqueGuide(guide, 'root.cube-estimate')?.diagram?.caption).toBe(
      DIAGRAM_CAPTIONS['3.4'],
    )
  })

  it('returns null when the guide has no such section', () => {
    expect(techniqueGuide(new Map(), 'add.transfer')).toBeNull()
  })
})
