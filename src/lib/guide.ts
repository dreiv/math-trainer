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
