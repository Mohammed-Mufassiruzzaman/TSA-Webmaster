// Course map: every module, lesson, level and pin on the site.
// Ported from course.js in the first, hand-coded version of this site. The structure lives in one place.

export type ModuleId = 'foundations' | 'toolkit' | 'ethics'
export type Hue = 'm1' | 'm2' | 'm3'

export interface Lesson {
  id: string
  title: string
  mins: number
}

export interface Module {
  id: ModuleId
  n: number
  title: string
  tagline: string
  color: 'blue' | 'red' | 'green'
  hue: Hue
  lessons: Lesson[]
}

export const MODULES: readonly Module[] = [
  {
    id: 'foundations',
    n: 1,
    title: 'Foundations',
    tagline: 'How AI actually works',
    color: 'blue',
    hue: 'm1',
    lessons: [
      { id: 'what-is-ai', title: 'What AI is, and what it is not', mins: 8 },
      { id: 'how-machines-learn', title: 'How machines learn from examples', mins: 10 },
      { id: 'language-models', title: 'How a chatbot picks the next word', mins: 10 },
    ],
  },
  {
    id: 'toolkit',
    n: 2,
    title: 'Toolkit',
    tagline: 'Using AI well',
    color: 'red',
    hue: 'm2',
    lessons: [
      { id: 'ai-tools', title: 'Pick the right tool for the job', mins: 8 },
      { id: 'prompting', title: 'Write prompts that get useful answers', mins: 10 },
      { id: 'study-smarter', title: 'Study with AI, then check its work', mins: 10 },
    ],
  },
  {
    id: 'ethics',
    n: 3,
    title: 'Ethics',
    tagline: 'Using AI right',
    color: 'green',
    hue: 'm3',
    lessons: [
      { id: 'academic-integrity', title: 'Your work, your name', mins: 9 },
      { id: 'bias-and-fairness', title: 'When AI is unfair', mins: 9 },
      { id: 'privacy-and-truth', title: 'Privacy, deepfakes and the power bill', mins: 10 },
    ],
  },
]

export const XP = {
  activity: 30,
  question: 10,
  lesson: 20,
  checkpointQuestion: 15,
  checkpointPass: 30,
  tryIt: 10,
} as const

export const CHECKPOINT_PASS = 4 // out of 6

export interface Level {
  level: number
  name: string
  at: number
}

export const LEVELS: readonly Level[] = [
  { level: 1, name: 'Newcomer', at: 0 },
  { level: 2, name: 'Tinkerer', at: 100 },
  { level: 3, name: 'Pattern Finder', at: 250 },
  { level: 4, name: 'Prompt Crafter', at: 450 },
  { level: 5, name: 'Fact Checker', at: 700 },
  { level: 6, name: 'AI Navigator', at: 1000 },
]

export const BADGES = [
  { id: 'lid-lifted', name: 'Lid Lifted', how: 'Finish your first lesson' },
  { id: 'pattern-spotter', name: 'Pattern Spotter', how: 'Complete Foundations' },
  { id: 'tool-belt', name: 'Tool Belt', how: 'Complete Toolkit' },
  { id: 'fair-player', name: 'Fair Player', how: 'Complete Ethics' },
  { id: 'sharp-eye', name: 'Sharp Eye', how: 'Catch every made-up claim' },
  { id: 'prompt-smith', name: 'Prompt Smith', how: 'Build a full-strength prompt' },
  { id: 'perfect-score', name: 'Perfect Score', how: 'Ace any checkpoint' },
  { id: 'on-a-roll', name: 'On a Roll', how: 'Finish three lessons in one day' },
  { id: 'word-nerd', name: 'Word Nerd', how: 'Open ten glossary terms' },
  { id: 'good-call', name: 'Good Call', how: 'Sort the integrity cases' },
  { id: 'lockbox', name: 'Lockbox', how: 'Ace the privacy sort' },
  { id: 'graduate', name: 'Graduate', how: 'Finish all nine lessons and three checkpoints' },
] as const

export type BadgeId = (typeof BADGES)[number]['id']
export type Badge = (typeof BADGES)[number]

export const lessonKey = (moduleId: string, lessonId: string): string => `${moduleId}/${lessonId}`
export const lessonUrl = (moduleId: string, lessonId: string): string => `/learn/${moduleId}/${lessonId}`
export const checkpointUrl = (moduleId: string): string => `/learn/${moduleId}/checkpoint`

export interface Step {
  kind: 'lesson' | 'checkpoint'
  module: Module
  key: string
  title: string
  url: string
}

// Flat, ordered list of everything a learner can finish.
export const STEPS: readonly Step[] = MODULES.flatMap((m): Step[] => [
  ...m.lessons.map(
    (l): Step => ({
      kind: 'lesson',
      module: m,
      key: lessonKey(m.id, l.id),
      title: l.title,
      url: lessonUrl(m.id, l.id),
    }),
  ),
  {
    kind: 'checkpoint',
    module: m,
    key: `${m.id}/checkpoint`,
    title: `${m.title} checkpoint`,
    url: checkpointUrl(m.id),
  },
])

export const findStep = (key: string): Step | undefined => STEPS.find((s) => s.key === key)
export const findModule = (moduleId: string): Module | undefined => MODULES.find((m) => m.id === moduleId)
