import type { Hue } from '@/lib/course'

// Strong ease-out (build spec 2.2). Used for every lesson-page entrance and hover.
export const EASE_OUT = [0.23, 1, 0.32, 1] as const

// Module hues, from the design tokens. A hue only marks which module the reader is in.
export const HUE: Record<Hue, string> = {
  m1: 'var(--color-m1)',
  m2: 'var(--color-m2)',
  m3: 'var(--color-m3)',
}
