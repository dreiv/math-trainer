import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { formatAnswer } from '@/domain/format'
import { grade as gradeAnswer, parseGiven, type Given } from '@/domain/grading'
import { buildPlan, buildProblems, makeSession, SEED_RANGE } from '@/domain/sessionPlan'
import type { Attempt, Grade, Problem, Session, Settings } from '@/domain/types'
import { useCardsStore } from './cards'
import { useHistoryStore } from './history'

export type Phase = 'asking' | 'stopped' | 'revealed' | 'finished'

/** What `respond()` worked out; `confirm()` turns it into an `Attempt`. */
interface Pending {
  givenText: string | null
  autoGrade: Grade | null
  error: number | null
  relError: number | null
}

interface StartOptions {
  seed?: number
  now?: Date
}

const copySession = (s: Session): Session => ({
  ...s,
  plan: [...s.plan],
  attempts: [...s.attempts],
})

type Invalid = { error: 'invalid' }

function isInvalid(parsed: Given | Invalid): parsed is Invalid {
  return typeof parsed === 'object' && parsed !== null && 'error' in parsed
}

export const useSessionStore = defineStore('session', () => {
  const cards = useCardsStore()
  const history = useHistoryStore()

  const session = ref<Session | null>(null)
  const problems = ref<Problem[]>([])
  const index = ref(0)
  const phase = ref<Phase>('finished')
  /** `performance.now()` when the current problem was shown. */
  const startedAtMs = ref(0)
  const frozenMs = ref(0)
  /** Raw text of the answer input. */
  const given = ref('')
  const pending = ref<Pending | null>(null)
  const inputError = ref<'invalid' | null>(null)

  const current = computed<Problem | null>(() => problems.value[index.value] ?? null)
  const total = computed(() => session.value?.plan.length ?? 0)
  const autoGrade = computed<Grade | null>(() => pending.value?.autoGrade ?? null)
  /** A session is running in this tab. */
  const isOpen = computed(() => session.value !== null && phase.value !== 'finished')
  /** The session "Resume" would continue: the running one, else the newest unfinished one in history. */
  const openSession = computed<Session | null>(() => {
    if (session.value && session.value.finishedAt === null) return session.value
    return history.sessions.filter((s) => s.finishedAt === null).at(-1) ?? null
  })

  function startProblem(): void {
    phase.value = 'asking'
    startedAtMs.value = performance.now()
    frozenMs.value = 0
    given.value = ''
    pending.value = null
    inputError.value = null
  }

  /** Typing into the answer field also clears the "not a valid answer" message. */
  function setGiven(text: string): void {
    given.value = text
    inputError.value = null
  }

  function persist(): void {
    if (!session.value) return
    const copy = copySession(session.value)
    if (!history.update(copy)) history.add(copy)
  }

  /** Unfinished sessions in history: kept (as finished early) when answered, dropped when empty. */
  function closeOpenSessions(): void {
    for (const s of history.sessions.filter((x) => x.finishedAt === null)) {
      if (s.attempts.length === 0) history.remove(s.id)
      else history.update({ ...copySession(s), finishedAt: new Date().toISOString() })
    }
  }

  function start(settings: Settings, options: StartOptions = {}): void {
    const { seed = Date.now() % SEED_RANGE, now = new Date() } = options
    closeOpenSessions()
    const built = buildPlan({ settings, cards: cards.cards, seed, now })
    session.value = makeSession({ id: crypto.randomUUID(), settings, plan: built.plan, seed, now })
    problems.value = built.problems
    index.value = 0
    startProblem()
  }

  /** Continue the open session at its first unanswered problem (the timer starts over). */
  function resume(): boolean {
    const open = openSession.value
    if (!open) return false
    const live = session.value?.id === open.id ? open : copySession(open)
    session.value = live
    problems.value = buildProblems(live)
    index.value = live.attempts.length
    if (index.value >= problems.value.length) {
      finish()
      return false
    }
    startProblem()
    return true
  }

  function stop(nowMs: number): void {
    if (phase.value !== 'asking') return
    frozenMs.value = Math.max(0, nowMs - startedAtMs.value)
    phase.value = 'stopped'
  }

  /** Parse and auto-grade the typed answer. Returns false (and stays `stopped`) on invalid text. */
  function respond(): boolean {
    const problem = current.value
    if (phase.value !== 'stopped' || !problem) return false
    const parsed = parseGiven(given.value, problem.answer.kind)
    if (isInvalid(parsed)) {
      inputError.value = 'invalid'
      return false
    }
    const result = parsed === null ? null : gradeAnswer(problem.answer, parsed)
    pending.value = {
      givenText: parsed === null ? null : given.value.trim(),
      autoGrade: result?.grade ?? null,
      error: result?.error ?? null,
      relError: result?.relError ?? null,
    }
    inputError.value = null
    phase.value = 'revealed'
    return true
  }

  /** Store the final grade: attempt, card review and history. The last answer finishes the session. */
  function confirm(chosen: Grade): boolean {
    const s = session.value
    const problem = current.value
    const p = pending.value
    if (!s || !problem || !p || phase.value !== 'revealed') return false
    if (s.attempts.length > index.value) return false
    const attempt: Attempt = {
      problemId: problem.id,
      techniqueId: problem.techniqueId,
      family: problem.family,
      level: problem.level,
      prompt: problem.prompt,
      correctText: formatAnswer(problem.answer),
      givenText: p.givenText,
      timeMs: frozenMs.value,
      autoGrade: p.autoGrade,
      grade: chosen,
      error: p.error,
      relError: p.relError,
    }
    s.attempts.push(attempt)
    const now = new Date()
    cards.applyGrade(problem.techniqueId, chosen, now)
    if (s.attempts.length >= s.plan.length) s.finishedAt = now.toISOString()
    persist()
    return true
  }

  /** Finish and return the session id; null while the session has more problems. */
  function next(): string | null {
    const s = session.value
    if (!s || phase.value !== 'revealed' || s.attempts.length <= index.value) return null
    if (s.finishedAt !== null) return finish()
    index.value += 1
    startProblem()
    return null
  }

  function finish(): string | null {
    const s = session.value
    if (!s) return null
    s.finishedAt ??= new Date().toISOString()
    phase.value = 'finished'
    persist()
    return s.id
  }

  /** End early. Returns the id to show results for, or null when nothing was answered. */
  function quit(): string | null {
    const s = session.value
    if (!s) return null
    if (s.attempts.length > 0) return finish()
    history.remove(s.id)
    session.value = null
    problems.value = []
    phase.value = 'finished'
    return null
  }

  return {
    session,
    problems,
    index,
    phase,
    startedAtMs,
    frozenMs,
    given,
    inputError,
    setGiven,
    current,
    total,
    autoGrade,
    pending,
    isOpen,
    openSession,
    start,
    resume,
    stop,
    respond,
    confirm,
    next,
    finish,
    quit,
  }
})
