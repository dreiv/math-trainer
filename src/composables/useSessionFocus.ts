import { unrefElement } from '@vueuse/core'
import { nextTick, useTemplateRef, type ComponentPublicInstance } from 'vue'
import type { Grade } from '@/domain/types'
import type { ViewPhase } from './viewPhase'

/** Moves focus to the main control of the current phase. Expects the template refs of `SessionView`. */
export function useSessionFocus(phase: () => ViewPhase, grade: () => Grade | null) {
  const stopButton = useTemplateRef<ComponentPublicInstance>('stopButton')
  const answerInput = useTemplateRef<HTMLInputElement>('answerInput')
  const nextButton = useTemplateRef<ComponentPublicInstance>('nextButton')
  const gradeArea = useTemplateRef<HTMLDivElement>('gradeArea')

  function focusPrimary(): void {
    const current = phase()
    const target =
      current === 'asking'
        ? unrefElement(stopButton)
        : current === 'stopped'
          ? answerInput.value
          : grade() !== null
            ? unrefElement(nextButton)
            : gradeArea.value?.querySelector('button')
    if (target instanceof HTMLElement) target.focus()
  }

  function focusNext(): void {
    void nextTick(() => unrefElement(nextButton)?.focus())
  }

  return { focusPrimary, focusNext }
}
