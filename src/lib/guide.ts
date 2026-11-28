import { parseGuide } from '@/domain/guide'
import guideSource from '../../docs/mental_arithmetic_guide.md?raw'

/** The guide, parsed once. It is bundled at build time, so there is nothing to fetch. */
export const GUIDE = parseGuide(guideSource)
