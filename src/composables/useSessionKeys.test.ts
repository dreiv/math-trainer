import { describe, expect, it } from 'vitest'
import { resolveKey, type KeyTarget } from './useSessionKeys'

const NONE: KeyTarget = { typing: false, onControl: false, onGrade: false }
const FIELD: KeyTarget = { typing: true, onControl: false, onGrade: false }
const BUTTON: KeyTarget = { typing: false, onControl: true, onGrade: false }
const GRADE_BUTTON: KeyTarget = { typing: false, onControl: true, onGrade: true }

describe('resolveKey', () => {
  describe('while asking', () => {
    it('stops on Space or Enter outside a control', () => {
      expect(resolveKey('asking', ' ', NONE)).toEqual({ type: 'stop' })
      expect(resolveKey('asking', 'Enter', NONE)).toEqual({ type: 'stop' })
    })

    it('leaves Space and Enter to a focused button or link', () => {
      expect(resolveKey('asking', ' ', BUTTON)).toBeNull()
      expect(resolveKey('asking', 'Enter', BUTTON)).toBeNull()
    })

    it('ignores other keys', () => {
      expect(resolveKey('asking', 'a', NONE)).toBeNull()
      expect(resolveKey('asking', '1', NONE)).toBeNull()
    })
  })

  describe('while stopped', () => {
    it('responds on Enter, in the field or outside a control', () => {
      expect(resolveKey('stopped', 'Enter', FIELD)).toEqual({ type: 'respond' })
      expect(resolveKey('stopped', 'Enter', NONE)).toEqual({ type: 'respond' })
    })

    it('leaves Enter to a focused button', () => {
      expect(resolveKey('stopped', 'Enter', BUTTON)).toBeNull()
    })

    it('does not treat Space as a shortcut, nor steal keys typed into the field', () => {
      expect(resolveKey('stopped', ' ', NONE)).toBeNull()
      expect(resolveKey('stopped', ' ', FIELD)).toBeNull()
      expect(resolveKey('stopped', '1', FIELD)).toBeNull()
    })
  })

  describe('while revealed', () => {
    it('grades with 1, 2 and 3', () => {
      expect(resolveKey('revealed', '1', NONE)).toEqual({ type: 'grade', grade: 'right' })
      expect(resolveKey('revealed', '2', NONE)).toEqual({ type: 'grade', grade: 'close' })
      expect(resolveKey('revealed', '3', GRADE_BUTTON)).toEqual({ type: 'grade', grade: 'wrong' })
    })

    it('moves on with Enter outside a control or on a grade button', () => {
      expect(resolveKey('revealed', 'Enter', NONE)).toEqual({ type: 'next' })
      expect(resolveKey('revealed', 'Enter', GRADE_BUTTON)).toEqual({ type: 'next' })
    })

    it('leaves Enter to any other focused control', () => {
      expect(resolveKey('revealed', 'Enter', BUTTON)).toBeNull()
    })

    it('ignores other keys', () => {
      expect(resolveKey('revealed', ' ', NONE)).toBeNull()
      expect(resolveKey('revealed', '4', NONE)).toBeNull()
    })
  })
})
