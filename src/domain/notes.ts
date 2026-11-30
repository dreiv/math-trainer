import { NOTES_ADD_SUB } from './notes-add-sub'
import { NOTES_DIV_ROOT } from './notes-div-root'
import { NOTES_MUL } from './notes-mul'
import type { TechniqueId } from './techniques'

/** Four short notes per technique, drawn from the guide, for the "How it works" panel. */
export interface TechniqueNotes {
  /** Why the method works, in one sentence. */
  idea: string
  /** When it pays off. */
  fits: string
  /** When to leave it alone. */
  skip: string
  /** The usual slip. */
  trap: string
}

export const NOTES: Record<TechniqueId, TechniqueNotes> = {
  ...NOTES_ADD_SUB,
  ...NOTES_MUL,
  ...NOTES_DIV_ROOT,
}
