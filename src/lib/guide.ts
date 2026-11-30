import { parseChapters } from '@/domain/guideChapters'
import { parseGuide } from '@/domain/guide'
import guideSource from '../../docs/mental_arithmetic_guide.md?raw'

/** The guide, parsed once. It is bundled at build time, so there is nothing to fetch. */
export const GUIDE = parseGuide(guideSource)

/**
 * The whole guide, chapter by chapter, for the Guide page. The guide's own "Contents" list is left
 * out: the page builds a table of contents with links.
 */
export const GUIDE_CHAPTERS = parseChapters(guideSource).filter((c) => c.title !== 'Contents')

/**
 * The id the Guide page gives a section's heading, for linking to it: `'5.2'` becomes
 * `'5-2-compensation'`. `null` when the guide has no such section.
 */
export function guideSectionId(number: string): string | null {
  for (const chapter of GUIDE_CHAPTERS) {
    for (const block of chapter.blocks) {
      if (block.kind === 'heading' && block.text.startsWith(`${number} `)) return block.id
    }
  }
  return null
}
