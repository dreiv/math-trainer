import type { Grade, Mode } from './types'

export const MODE_LABELS: Record<Mode, string> = {
  mixed: 'Mixed',
  focus: 'Focus',
  diagnostic: 'Diagnostic',
}

export const GRADE_LABELS: Record<Grade, string> = {
  right: 'Right',
  close: 'Close',
  wrong: 'Wrong',
}
