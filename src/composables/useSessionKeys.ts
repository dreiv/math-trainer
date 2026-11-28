import { onKeyStroke } from '@vueuse/core'
import type { Grade } from '@/domain/types'
import type { ViewPhase } from './viewPhase'

export type KeyAction =
  { type: 'stop' } | { type: 'respond' } | { type: 'next' } | { type: 'grade'; grade: Grade }

/** What has the keyboard focus, as far as the shortcuts care. */
export interface KeyTarget {
  /** A text field: only Enter is a shortcut there. */
  typing: boolean
  /** A button or link, which already handles Enter and Space itself. */
  onControl: boolean
  /** Inside the grade buttons. */
  onGrade: boolean
}

const GRADE_KEYS: Record<string, Grade> = { '1': 'right', '2': 'close', '3': 'wrong' }

export function resolveKey(phase: ViewPhase, key: string, target: KeyTarget): KeyAction | null {
  const { typing, onControl, onGrade } = target
  if (typing && key !== 'Enter') return null
  if (phase === 'asking') {
    return (key === 'Enter' || key === ' ') && !onControl ? { type: 'stop' } : null
  }
  if (phase === 'stopped') {
    return key === 'Enter' && (typing || !onControl) ? { type: 'respond' } : null
  }
  const grade = GRADE_KEYS[key]
  if (grade) return { type: 'grade', grade }
  return key === 'Enter' && (!onControl || onGrade) ? { type: 'next' } : null
}

export interface SessionKeyOptions {
  phase: () => ViewPhase
  /** False while a dialog is open or there is nothing to answer. */
  enabled: () => boolean
  onStop: () => void
  onRespond: () => void
  onNext: () => void
  onGrade: (grade: Grade) => void
}

export function useSessionKeys(options: SessionKeyOptions): void {
  onKeyStroke((event) => {
    if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return
    if (!options.enabled()) return
    const target = event.target
    const action = resolveKey(options.phase(), event.key, {
      typing:
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target instanceof HTMLSelectElement,
      onControl: target instanceof HTMLButtonElement || target instanceof HTMLAnchorElement,
      onGrade: target instanceof Element && target.closest('[data-grade-buttons]') !== null,
    })
    if (!action) return
    event.preventDefault()
    if (action.type === 'stop') options.onStop()
    else if (action.type === 'respond') options.onRespond()
    else if (action.type === 'next') options.onNext()
    else options.onGrade(action.grade)
  })
}
