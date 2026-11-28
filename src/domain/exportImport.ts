import * as v from 'valibot'
import { ExportFileSchema, type ExportFile } from './schemas'
import type { Cards, Session } from './types'

export const EXPORT_VERSION = 1

export type ImportResult =
  | { ok: true; file: ExportFile }
  | { ok: false; reason: 'not-json' | 'not-math-trainer' | 'invalid'; message: string }

export function buildExport(
  sessions: readonly Session[],
  cards: Cards,
  now = new Date(),
): ExportFile {
  return {
    app: 'math-trainer',
    version: EXPORT_VERSION,
    exportedAt: now.toISOString(),
    sessions: [...sessions],
    cards,
  }
}

/** Parse and validate an export file. Never throws: problems come back as `ok: false`. */
export function parseImport(text: string): ImportResult {
  let data: unknown
  try {
    data = JSON.parse(text)
  } catch {
    return { ok: false, reason: 'not-json', message: 'This file is not valid JSON.' }
  }
  const parsed = v.safeParse(ExportFileSchema, data)
  if (parsed.success) return { ok: true, file: parsed.output }
  const isOurs =
    typeof data === 'object' && data !== null && 'app' in data && data.app === 'math-trainer'
  return isOurs
    ? {
        ok: false,
        reason: 'invalid',
        message: 'This Math Trainer file is damaged or from a newer version.',
      }
    : { ok: false, reason: 'not-math-trainer', message: 'This is not a Math Trainer export file.' }
}

/** Add the incoming sessions whose id is not known yet. Existing sessions always win. */
export function mergeSessions(
  existing: readonly Session[],
  incoming: readonly Session[],
): { sessions: Session[]; added: number } {
  const known = new Set(existing.map((s) => s.id))
  const fresh: Session[] = []
  for (const s of incoming) {
    if (known.has(s.id)) continue
    known.add(s.id)
    fresh.push(s)
  }
  return { sessions: [...existing, ...fresh], added: fresh.length }
}
