// Progress store. Ported from store.js in the first, hand-coded version of this site.
// Everything a learner earns is kept in this browser's localStorage under the
// same key as the first version of the site, so no account, login or server is needed.
// Only this file touches localStorage.

import {
  BADGES,
  CHECKPOINT_PASS,
  LEVELS,
  STEPS,
  XP,
  findModule,
  findStep,
  type Badge,
  type BadgeId,
  type Level,
  type Module,
} from './course'

const KEY = 'unboxed:progress:v1'

export interface Checkpoint {
  best: number
  total: number
  passed: boolean
  t: number
}

export interface LogEntry {
  t: number
  text: string
  xp: number
}

export interface ProgressState {
  v: 1
  xp: number
  awards: Record<string, number>
  lessons: Record<string, number>
  activities: Record<string, number>
  checkpoints: Record<string, Checkpoint>
  badges: Record<string, number>
  glossary: string[]
  days: string[]
  log: LogEntry[]
  flags: Record<string, boolean>
  name: string
}

export interface XpEvent {
  amount: number
  label: string
  total: number
}

export interface LevelInfo extends Level {
  next: Level | null
  toNext: number
  progress: number
}

export interface StoreEvents {
  xp: XpEvent
  level: LevelInfo
  badge: Badge
  change: ProgressState
}
export type StoreEventType = keyof StoreEvents

export interface ModuleProgress {
  done: number
  total: number
  complete: boolean
  module: Module | undefined
}

export interface CheckpointResult {
  score: number
  total: number
  passed: boolean
}

const blank = (): ProgressState => ({
  v: 1,
  xp: 0,
  awards: {},
  lessons: {},
  activities: {},
  checkpoints: {},
  badges: {},
  glossary: [],
  days: [],
  log: [],
  flags: {},
  name: '',
})

// ---- Defensive parsing of stored data --------------------------------------
// Stored JSON is untrusted. Only known keys are copied, values are coerced to
// the right type, and prototype-polluting keys are dropped. Nothing is merged.

const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype'])
const MAX_KEY_LENGTH = 200

const isPlainObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const isSafeKey = (key: string): boolean =>
  key.length > 0 && key.length <= MAX_KEY_LENGTH && !FORBIDDEN_KEYS.has(key)

const toNumber = (value: unknown, fallback = 0): number => {
  const n = typeof value === 'number' ? value : Number(value)
  return Number.isFinite(n) ? n : fallback
}

const toText = (value: unknown, max: number): string => (typeof value === 'string' ? value.slice(0, max) : '')

function numberRecord(input: unknown): Record<string, number> {
  const out: Record<string, number> = {}
  if (!isPlainObject(input)) return out
  for (const [k, v] of Object.entries(input)) {
    if (isSafeKey(k)) out[k] = toNumber(v)
  }
  return out
}

function booleanRecord(input: unknown): Record<string, boolean> {
  const out: Record<string, boolean> = {}
  if (!isPlainObject(input)) return out
  for (const [k, v] of Object.entries(input)) {
    if (isSafeKey(k)) out[k] = v === true
  }
  return out
}

function checkpointRecord(input: unknown): Record<string, Checkpoint> {
  const out: Record<string, Checkpoint> = {}
  if (!isPlainObject(input)) return out
  for (const [k, v] of Object.entries(input)) {
    if (!isSafeKey(k) || !isPlainObject(v)) continue
    out[k] = {
      best: toNumber(v.best),
      total: toNumber(v.total),
      passed: v.passed === true,
      t: toNumber(v.t),
    }
  }
  return out
}

function stringList(input: unknown, max: number): string[] {
  if (!Array.isArray(input)) return []
  return input.filter((x): x is string => typeof x === 'string' && isSafeKey(x)).slice(0, max)
}

function logList(input: unknown): LogEntry[] {
  if (!Array.isArray(input)) return []
  const out: LogEntry[] = []
  for (const item of input.slice(0, 40)) {
    if (!isPlainObject(item)) continue
    out.push({ t: toNumber(item.t), text: toText(item.text, 300), xp: toNumber(item.xp) })
  }
  return out
}

function sanitize(input: unknown): ProgressState {
  const out = blank()
  if (!isPlainObject(input) || input.v !== 1) return out
  out.xp = Math.max(0, Math.floor(toNumber(input.xp)))
  out.awards = numberRecord(input.awards)
  out.lessons = numberRecord(input.lessons)
  out.activities = numberRecord(input.activities)
  out.checkpoints = checkpointRecord(input.checkpoints)
  out.badges = numberRecord(input.badges)
  out.glossary = stringList(input.glossary, 500)
  out.days = stringList(input.days, 1000)
  out.log = logList(input.log)
  out.flags = booleanRecord(input.flags)
  out.name = toText(input.name, 60)
  return out
}

// ---- Storage ----------------------------------------------------------------
// `cache` is the one in-memory copy. Its identity only changes on a write, so
// React's useSyncExternalStore sees a stable snapshot between changes.
// If localStorage is blocked, `memoryOnly` keeps progress for the session.

let cache: ProgressState | null = null
let memoryOnly = false

function load(): ProgressState {
  if (memoryOnly) return cache ?? blank()
  let raw: string | null
  try {
    raw = localStorage.getItem(KEY)
  } catch {
    memoryOnly = true
    return cache ?? blank()
  }
  if (!raw) return blank()
  try {
    return sanitize(JSON.parse(raw))
  } catch {
    return blank()
  }
}

export function getState(): ProgressState {
  if (!cache) cache = load()
  return cache
}

// A private copy, so a mutation is not visible to React until commit().
const read = (): ProgressState => structuredClone(getState())

// Change listeners (React) and typed events (toasts). Both fire on every change.
const listeners = new Set<() => void>()
const bus = new EventTarget()

export function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function on<K extends StoreEventType>(type: K, fn: (detail: StoreEvents[K]) => void): () => void {
  const handler = (event: Event) => fn((event as CustomEvent<StoreEvents[K]>).detail)
  bus.addEventListener(type, handler)
  return () => bus.removeEventListener(type, handler)
}

function emit<K extends StoreEventType>(type: K, detail: StoreEvents[K]): void {
  bus.dispatchEvent(new CustomEvent(type, { detail }))
}

function write(state: ProgressState): void {
  cache = state
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
  } catch {
    memoryOnly = true
  }
  listeners.forEach((listener) => listener())
  emit('change', state)
}

// ---- Levels, days and pins ---------------------------------------------------

const today = (): string => {
  const d = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

export function levelFor(xp: number): LevelInfo {
  let current: Level = LEVELS[0]
  for (const lvl of LEVELS) if (xp >= lvl.at) current = lvl
  const next = LEVELS.find((l) => l.at > xp) ?? null
  const span = next ? next.at - current.at : 1
  return {
    ...current,
    next,
    toNext: next ? next.at - xp : 0,
    progress: next ? (xp - current.at) / span : 1,
  }
}

function note(state: ProgressState, text: string, xp: number): void {
  state.log.unshift({ t: Date.now(), text, xp })
  state.log = state.log.slice(0, 40)
}

type Queued =
  | { type: 'xp'; detail: XpEvent }
  | { type: 'level'; detail: LevelInfo }
  | { type: 'badge'; detail: Badge }

// Events are queued while state changes, then sent after it is saved.
let queue: Queued[] = []

// Add XP once per key. Returns true if this was a new award.
// Small awards can skip the activity log or the toast so neither gets noisy.
function grant(
  state: ProgressState,
  key: string,
  amount: number,
  label: string,
  { log = true, announce = true }: { log?: boolean; announce?: boolean } = {},
): boolean {
  if (state.awards[key]) return false
  const before = levelFor(state.xp)
  state.awards[key] = amount
  state.xp += amount
  const day = today()
  if (!state.days.includes(day)) state.days.push(day)
  if (log) note(state, label, amount)
  const after = levelFor(state.xp)
  if (announce) queue.push({ type: 'xp', detail: { amount, label, total: state.xp } })
  if (after.level > before.level) queue.push({ type: 'level', detail: after })
  return true
}

function pin(state: ProgressState, id: BadgeId): boolean {
  if (state.badges[id]) return false
  const badge = BADGES.find((b) => b.id === id)
  if (!badge) return false
  state.badges[id] = Date.now()
  note(state, `Earned the ${badge.name} pin`, 0)
  queue.push({ type: 'badge', detail: badge })
  return true
}

function commit(state: ProgressState): void {
  checkBadges(state)
  write(state)
  const pending = queue
  queue = []
  for (const item of pending) {
    if (item.type === 'xp') emit('xp', item.detail)
    else if (item.type === 'level') emit('level', item.detail)
    else emit('badge', item.detail)
  }
}

// ---- Reading progress ---------------------------------------------------------

export function moduleProgress(moduleId: string, state: ProgressState = read()): ModuleProgress {
  const keys = STEPS.filter((s) => s.module.id === moduleId).map((s) => s.key)
  const done = keys.filter((k) => isDone(k, state)).length
  return { done, total: keys.length, complete: done === keys.length, module: findModule(moduleId) }
}

export function isDone(key: string, state: ProgressState = getState()): boolean {
  if (key.endsWith('/checkpoint')) {
    const cp = state.checkpoints[key.split('/')[0]]
    return Boolean(cp && cp.passed)
  }
  return Boolean(state.lessons[key])
}

export function overall(state: ProgressState = getState()): { done: number; total: number; complete: boolean } {
  const done = STEPS.filter((s) => isDone(s.key, state)).length
  return { done, total: STEPS.length, complete: done === STEPS.length }
}

export function nextStep(state: ProgressState = getState()) {
  return STEPS.find((s) => !isDone(s.key, state)) ?? null
}

export function hasAward(key: string): boolean {
  return Boolean(getState().awards[key])
}

function checkBadges(state: ProgressState): void {
  const lessonsDone = Object.keys(state.lessons).length
  if (lessonsDone >= 1) pin(state, 'lid-lifted')
  if (moduleProgress('foundations', state).complete) pin(state, 'pattern-spotter')
  if (moduleProgress('toolkit', state).complete) pin(state, 'tool-belt')
  if (moduleProgress('ethics', state).complete) pin(state, 'fair-player')
  if (Object.values(state.checkpoints).some((c) => c.best === c.total)) pin(state, 'perfect-score')
  if (state.glossary.length >= 10) pin(state, 'word-nerd')
  const perDay: Record<string, number> = {}
  Object.values(state.lessons).forEach((t) => {
    const d = new Date(t).toDateString()
    perDay[d] = (perDay[d] ?? 0) + 1
  })
  if (Object.values(perDay).some((n) => n >= 3)) pin(state, 'on-a-roll')
  if (overall(state).complete) pin(state, 'graduate')
}

// ---- Things a learner can do --------------------------------------------------

export function completeActivity(lessonKey: string, label?: string): void {
  const state = read()
  const step = findStep(lessonKey)
  if (!state.activities[lessonKey]) state.activities[lessonKey] = Date.now()
  grant(state, `act:${lessonKey}`, XP.activity, label || `Activity: ${step ? step.title : lessonKey}`)
  commit(state)
}

export function answerQuestion(lessonKey: string, index: number): boolean {
  const state = read()
  const fresh = grant(state, `q:${lessonKey}:${index}`, XP.question, `Quick check, question ${index + 1}`, {
    log: false,
  })
  commit(state)
  return fresh
}

export function completeLesson(lessonKey: string): void {
  const state = read()
  const step = findStep(lessonKey)
  if (!state.lessons[lessonKey]) state.lessons[lessonKey] = Date.now()
  const label = `Finished: ${step ? step.title : lessonKey}`
  const fresh = grant(state, `lesson:${lessonKey}`, XP.lesson, label, { log: false })
  // The log shows one line per lesson: the finish bonus plus its quick check.
  if (fresh) {
    const quiz = Object.keys(state.awards).filter((k) => k.startsWith(`q:${lessonKey}:`)).length * XP.question
    note(state, label, XP.lesson + quiz)
  }
  commit(state)
}

export function recordCheckpoint(moduleId: string, correctIndexes: number[], total: number): CheckpointResult {
  const state = read()
  const mod = findModule(moduleId)
  const score = correctIndexes.length
  const prev: Checkpoint = state.checkpoints[moduleId] ?? { best: 0, total, passed: false, t: 0 }
  // Six questions are graded at once, so they share one toast and one log line.
  const quiet = { log: false, announce: false }
  const before = state.xp
  correctIndexes.forEach((i) => {
    grant(state, `cp:${moduleId}:q${i}`, XP.checkpointQuestion, '', quiet)
  })
  const passed = prev.passed || score >= CHECKPOINT_PASS
  state.checkpoints[moduleId] = { best: Math.max(prev.best, score), total, passed, t: Date.now() }
  if (passed) grant(state, `cp:${moduleId}:pass`, XP.checkpointPass, '', quiet)
  const gained = state.xp - before
  if (gained > 0) {
    const label = `${mod ? mod.title : moduleId} checkpoint: ${score} of ${total} correct`
    note(state, label, gained)
    queue.unshift({ type: 'xp', detail: { amount: gained, label, total: state.xp } })
  }
  commit(state)
  return { score, total, passed: score >= CHECKPOINT_PASS }
}

export function bonus(key: string, amount: number, label: string): boolean {
  const state = read()
  const fresh = grant(state, key, amount, label)
  commit(state)
  return fresh
}

export function earnBadge(id: BadgeId): void {
  const state = read()
  pin(state, id)
  commit(state)
}

export function noteGlossary(termId: string): void {
  const state = read()
  if (state.glossary.includes(termId)) return
  state.glossary.push(termId)
  commit(state)
}

export function setFlag(name: string, value = true): void {
  if (!isSafeKey(name)) return
  const state = read()
  state.flags[name] = value
  commit(state)
}

export function setName(name: string): void {
  const state = read()
  state.name = String(name).slice(0, 60)
  commit(state)
}

export function reset(): void {
  memoryOnly = false
  cache = blank()
  try {
    localStorage.removeItem(KEY)
  } catch {
    memoryOnly = true
  }
  listeners.forEach((listener) => listener())
  emit('change', getState())
}
