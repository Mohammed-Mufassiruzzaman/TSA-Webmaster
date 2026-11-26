import type { ComponentType, ReactNode } from 'react'

// One quiz question. `answer` is the index of the correct option.
export type Q = {
  text: ReactNode
  options: ReactNode[]
  answer: 0 | 1 | 2 | 3
  why: ReactNode
}

export type Sorted = {
  doneLabel: string
  bins: { id: string; label: string }[]
  items: { text: string; bin: string; why: string; note?: string }[]
}

export type PromptLabData = {
  base: string
  parts: { name: string; hint: string; text: string }[]
  replies: [string, string, string]
}

export type ClaimData = {
  claims: { text: string; fake: boolean; why: string }[]
}

// What a lesson file exports. Body is the lesson reading and its activity and quiz.
export interface LessonDef {
  key: string
  description: string
  sources: { id: string; label: string }[]
  Body: ComponentType
}
