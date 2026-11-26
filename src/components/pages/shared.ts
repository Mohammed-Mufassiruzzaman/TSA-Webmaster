// Helpers shared by the page builders: step status, XP totals, dates and hue classes.

import { XP, type Hue } from '@/lib/course'
import { isDone, type ProgressState } from '@/lib/store'

// XP for one lesson: the reading finish, the activity and the three quick-check questions.
export const LESSON_XP = XP.activity + XP.question * 3 + XP.lesson
// XP for one checkpoint: six questions plus the pass bonus.
export const CHECKPOINT_XP = XP.checkpointQuestion * 6 + XP.checkpointPass

export type StepState = 'done' | 'started' | 'todo'

export const STATUS_LABEL: Record<StepState, string> = {
  done: 'Done',
  started: 'In progress',
  todo: 'Not started',
}

// A step is done when its lesson or checkpoint is complete. It is in progress
// once any activity, quick-check answer or checkpoint attempt has been recorded.
export function stepState(key: string, state: ProgressState): StepState {
  if (isDone(key, state)) return 'done'
  if (key.endsWith('/checkpoint')) {
    const moduleId = key.split('/')[0]
    return state.checkpoints[moduleId] ? 'started' : 'todo'
  }
  const quizPrefix = `q:${key}:`
  const answered = Object.keys(state.awards).some((k) => k.startsWith(quizPrefix))
  return state.activities[key] || answered ? 'started' : 'todo'
}

export const HUE_TEXT: Record<Hue, string> = {
  m1: 'text-m1',
  m2: 'text-m2',
  m3: 'text-m3',
}

export const HUE_BAR: Record<Hue, string> = {
  m1: 'bg-m1',
  m2: 'bg-m2',
  m3: 'bg-m3',
}

// Plain date for a log line: "Today", "Yesterday", or "Nov 12".
export function relativeDay(t: number, now: Date = new Date()): string {
  const then = new Date(t)
  if (then.toDateString() === now.toDateString()) return 'Today'
  const yesterday = new Date(now)
  yesterday.setDate(now.getDate() - 1)
  if (then.toDateString() === yesterday.toDateString()) return 'Yesterday'
  return then.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

export const longDate = (t: number): string =>
  new Date(t).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })

export const plural = (n: number, word: string): string => `${n} ${word}${n === 1 ? '' : 's'}`
