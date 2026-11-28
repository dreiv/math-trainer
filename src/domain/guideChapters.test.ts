import { describe, expect, it } from 'vitest'
import guideSource from '../../docs/mental_arithmetic_guide.md?raw'
import { parseChapters, slugify } from './guideChapters'

const SAMPLE = [
  '# Title',
  '',
  'Before the first chapter.',
  '',
  '## 1. One',
  '',
  'Intro.',
  '',
  '### 1.1 First part',
  '',
  'Part text.',
  '',
  '```mermaid {preview="true"}',
  '## looks like a chapter',
  'flowchart LR',
  '    A --> B',
  '```',
  '',
  'After the diagram.',
  '',
  '```ts',
  '## not a chapter either',
  '```',
  '',
  '---',
  '',
  '## 2. Two',
  '',
  'Body.',
].join('\n')

describe('parseChapters', () => {
  it('splits at ## headings and leaves out the title', () => {
    expect(parseChapters(SAMPLE).map((c) => c.title)).toEqual(['1. One', '2. Two'])
  })

  it('keeps headings, text and diagrams in reading order, and drops the closing rule', () => {
    const [one, two] = parseChapters(SAMPLE)
    expect(one?.blocks).toEqual([
      { kind: 'markdown', text: 'Intro.' },
      { kind: 'heading', id: '1-1-first-part', text: '1.1 First part' },
      { kind: 'markdown', text: 'Part text.' },
      { kind: 'diagram', source: '## looks like a chapter\nflowchart LR\n    A --> B' },
      { kind: 'markdown', text: 'After the diagram.\n\n```ts\n## not a chapter either\n```' },
    ])
    expect(two?.blocks).toEqual([{ kind: 'markdown', text: 'Body.' }])
  })

  it('gives every heading a URL-safe id that is unique in the document', () => {
    const doc = ['## A', '### Same', '## B', '### Same', '## Same'].join('\n')
    const ids = parseChapters(doc).flatMap((c) => [
      c.id,
      ...c.blocks.flatMap((b) => (b.kind === 'heading' ? [b.id] : [])),
    ])
    expect(ids).toEqual(['a', 'same', 'b', 'same-2', 'same-3'])
  })

  it('reads Windows line endings', () => {
    const chapters = parseChapters(SAMPLE.replaceAll('\n', '\r\n'))
    expect(chapters.map((c) => c.title)).toEqual(['1. One', '2. Two'])
  })
})

describe('slugify', () => {
  it('lowercases, drops punctuation and accents, and never returns an empty id', () => {
    expect(slugify('7.5 Difference of squares: equal distance')).toBe(
      '7-5-difference-of-squares-equal-distance',
    )
    expect(slugify('Radicals: exact forms, “estimates”')).toBe('radicals-exact-forms-estimates')
    expect(slugify('Café')).toBe('cafe')
    expect(slugify('???')).toBe('section')
  })
})

describe('the guide', () => {
  const chapters = parseChapters(guideSource)

  it('has chapters 1 to 14, in order', () => {
    const numbered = chapters.map((c) => /^(\d+)\. /.exec(c.title)?.[1]).filter(Boolean)
    expect(numbered).toEqual(Array.from({ length: 14 }, (_, i) => String(i + 1)))
  })

  it('leaves no Mermaid fence in a text block, and keeps every diagram', () => {
    const blocks = chapters.flatMap((c) => c.blocks)
    for (const block of blocks) {
      if (block.kind === 'markdown') expect(block.text).not.toContain('```mermaid')
    }
    const drawn = blocks.filter((b) => b.kind === 'diagram').length
    expect(drawn).toBe(guideSource.match(/^```mermaid/gm)?.length)
  })

  it('gives every heading in the guide a unique, URL-safe id', () => {
    const ids = chapters.flatMap((c) => [
      c.id,
      ...c.blocks.flatMap((b) => (b.kind === 'heading' ? [b.id] : [])),
    ])
    expect(ids.length).toBeGreaterThan(50)
    expect(new Set(ids).size).toBe(ids.length)
    for (const id of ids) expect(id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/)
  })

  it('gives every chapter some content', () => {
    for (const chapter of chapters) expect(chapter.blocks.length, chapter.title).toBeGreaterThan(0)
  })
})
