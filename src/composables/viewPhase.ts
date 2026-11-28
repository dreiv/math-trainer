import type { Phase } from '@/stores/session'

export type ViewPhase = Exclude<Phase, 'finished'>

/** After the last grade the store is `finished`, but the page keeps showing the reveal until the route changes. */
export const toViewPhase = (phase: Phase): ViewPhase => (phase === 'finished' ? 'revealed' : phase)
