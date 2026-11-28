/**
 * A piece of a chapter: a `###` heading, running Markdown text, or one Mermaid diagram. Chapters
 * are split into blocks so the page can draw each kind its own way.
 */
export type GuideBlock =
  | { kind: 'heading'; id: string; text: string }
  | { kind: 'markdown'; text: string }
  | { kind: 'diagram'; source: string }

/** One `##` chapter of `docs/mental_arithmetic_guide.md`. */
export interface GuideChapter {
  /** URL-safe and unique in the whole guide, so it can be linked to. */
  id: string
  title: string
  blocks: GuideBlock[]
}

const CHAPTER = /^## (.+)$/
const SECTION = /^### (.+)$/

/** `7.5 Difference of squares: ...` becomes `7-5-difference-of-squares`. */
export function slugify(text: string): string {
  return (
    text
      .normalize('NFKD')
      .toLowerCase()
      .replaceAll(/[^a-z0-9]+/g, '-')
      .replaceAll(/^-+|-+$/g, '') || 'section'
  )
}

/**
 * Splits the whole guide at its `##` headings. Inside a chapter, `###` headings, text and Mermaid
 * diagrams stay in reading order. Whatever comes before the first heading (the title) is left out.
 */
export function parseChapters(markdown: string): GuideChapter[] {
  const chapters: GuideChapter[] = []
  const used = new Set<string>()
  let text: string[] = []
  let diagram: string[] | null = null // lines of the Mermaid block being read
  let fenced = false // inside a code fence that is not Mermaid

  const uniqueId = (title: string): string => {
    const base = slugify(title)
    let id = base
    for (let n = 2; used.has(id); n += 1) id = `${base}-${n}`
    used.add(id)
    return id
  }

  const flush = (): void => {
    const body = text
      .join('\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim()
      .replace(/\n*---$/, '') // the rule that closes a chapter belongs to no block
      .trim()
    if (body) chapters.at(-1)?.blocks.push({ kind: 'markdown', text: body })
    text = []
  }

  for (const line of markdown.replace(/\r\n?/g, '\n').split('\n')) {
    if (diagram) {
      if (/^```\s*$/.test(line)) {
        chapters.at(-1)?.blocks.push({ kind: 'diagram', source: diagram.join('\n').trim() })
        diagram = null
      } else {
        diagram.push(line)
      }
    } else if (fenced) {
      text.push(line)
      if (line.startsWith('```')) fenced = false
    } else if (line.startsWith('```mermaid')) {
      flush()
      diagram = []
    } else if (line.startsWith('```')) {
      fenced = true
      text.push(line)
    } else {
      const chapter = CHAPTER.exec(line)?.[1]
      const section = SECTION.exec(line)?.[1]
      if (chapter) {
        flush()
        chapters.push({ id: uniqueId(chapter), title: chapter, blocks: [] })
      } else if (section && chapters.length > 0) {
        flush()
        chapters.at(-1)?.blocks.push({ kind: 'heading', id: uniqueId(section), text: section })
      } else {
        text.push(line)
      }
    }
  }
  flush()
  return chapters
}
