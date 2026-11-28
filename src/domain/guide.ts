import { TECHNIQUES, type Family, type TechniqueId } from './techniques'

/** One `### N.M` section of `docs/mental_arithmetic_guide.md`. */
export interface GuideSection {
  /** The section number, e.g. `5.2`. */
  number: string
  /** The heading after the number. */
  heading: string
  /** Markdown body without the Mermaid blocks. */
  body: string
  /** Mermaid sources found in the section. */
  diagrams: string[]
}

export type Guide = ReadonlyMap<string, GuideSection>

/** What the answer panel shows about a technique, taken from the guide. */
export interface TechniqueGuide {
  number: string
  heading: string
  body: string
  diagram: { caption: string; sources: string[] } | null
}

const SECTION = /^### (\d+\.\d+) (.+)$/
const HEADING = /^#{1,6} /
const MERMAID = /^```mermaid[^\n]*\n([\s\S]*?)^```[ \t]*$/gm

function toSection(number: string, heading: string, lines: string[]): GuideSection {
  const diagrams: string[] = []
  const body = lines
    .join('\n')
    .replace(MERMAID, (_block, source: string) => {
      diagrams.push(source.trim())
      return ''
    })
    .replace(/\n{3,}/g, '\n\n')
    .trim()
    .replace(/\n*---$/, '') // the rule that closes a chapter belongs to no section
    .trim()
  return { number, heading, body, diagrams }
}

/** Splits the guide into its numbered `###` sections, keyed by number. */
export function parseGuide(markdown: string): Guide {
  const sections = new Map<string, GuideSection>()
  let open: { number: string; heading: string; lines: string[] } | null = null
  let fenced = false

  const close = () => {
    if (open) sections.set(open.number, toSection(open.number, open.heading, open.lines))
    open = null
  }

  for (const line of markdown.replace(/\r\n?/g, '\n').split('\n')) {
    if (line.startsWith('```')) fenced = !fenced
    if (!fenced && HEADING.test(line)) {
      close()
      const match = SECTION.exec(line)
      if (match?.[1] && match[2]) open = { number: match[1], heading: match[2], lines: [] }
    } else {
      open?.lines.push(line)
    }
  }
  close()
  return sections
}

/** `'5.2 Compensation'` → `'5.2'`. */
export function sectionNumber(guideSection: string): string {
  return /^\d+\.\d+/.exec(guideSection)?.[0] ?? ''
}

/**
 * The guide sections whose diagram the app shows, each with a caption. A section listed here must
 * contain a Mermaid block (a test checks it). Add a line when the guide gets a new diagram.
 */
export const DIAGRAM_CAPTIONS = {
  '3.4': 'Choosing a method before you calculate',
  '5.5': 'Transfer and compensation reach the same total',
  '6.4': 'Counting up the gap',
  '7.8': 'Choosing a multiplication method',
  '8.8': 'Choosing a division method',
  '9.5': 'Finding a square root',
} as const

type DiagramSection = keyof typeof DIAGRAM_CAPTIONS

const isDiagramSection = (number: string): number is DiagramSection => number in DIAGRAM_CAPTIONS

/** Sections that should not use their family's diagram. */
const DIAGRAM_OVERRIDE: Partial<Record<string, DiagramSection>> = {
  '5.2': '5.5', // compensation and transfer are drawn together under 5.5
  '5.3': '5.5',
  '9.9': '3.4', // the roots diagram is about square roots
  '9.10': '3.4',
}

/** Everything else gets the diagram of its family; families without one use the general one. */
const FAMILY_DIAGRAM: Record<Family, DiagramSection> = {
  add: '3.4',
  sub: '3.4',
  mul: '7.8',
  div: '8.8',
  pct: '3.4',
  root: '9.5',
}

/** The guide text and the diagram for one technique, or `null` if its section is missing. */
export function techniqueGuide(guide: Guide, id: TechniqueId): TechniqueGuide | null {
  const technique = TECHNIQUES.find((t) => t.id === id)
  if (!technique) return null
  const own = sectionNumber(technique.guideSection)
  const section = guide.get(own)
  if (!section) return null

  const diagramNumber = isDiagramSection(own)
    ? own
    : (DIAGRAM_OVERRIDE[own] ?? FAMILY_DIAGRAM[technique.family])
  const sources = guide.get(diagramNumber)?.diagrams ?? []

  return {
    number: section.number,
    heading: section.heading,
    body: section.body,
    diagram: sources.length > 0 ? { caption: DIAGRAM_CAPTIONS[diagramNumber], sources } : null,
  }
}
