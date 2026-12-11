// The twelve pins, drawn as SVG in code.
// Built with JSX elements only, never raw markup strings.

import type { ReactNode } from 'react'
import { cn } from './utils'
import type { BadgeId } from './course'

// Each pin takes one of the module hues, or the accent.
// a = accent (cobalt), b = m1 Foundations (cobalt), c = m2 Toolkit (lemon), d = m3 Ethics (mint).
// Lemon and mint are too light for thin strokes on white, so those pins get a solid disc and an ink icon.
type Hue = 'a' | 'b' | 'c' | 'd'

const HUES: Record<BadgeId, Hue> = {
  'lid-lifted': 'a',
  'pattern-spotter': 'b',
  'tool-belt': 'c',
  'fair-player': 'd',
  'sharp-eye': 'c',
  'prompt-smith': 'c',
  'perfect-score': 'a',
  'on-a-roll': 'a',
  'word-nerd': 'b',
  'good-call': 'd',
  lockbox: 'd',
  graduate: 'a',
}

const HUE_CLASS: Record<Hue, string> = {
  a: 'text-accent-2',
  b: 'text-m1',
  c: 'text-ink',
  d: 'text-ink',
}

// Solid disc for the light hues. Cobalt hues use a tint of their own colour instead.
const SOLID_DISC: Partial<Record<Hue, string>> = {
  c: 'var(--color-lemon)',
  d: 'var(--color-mint)',
}

const ICONS: Record<BadgeId, ReactNode> = {
  'lid-lifted': (
    <>
      <path d="M5 11h14v8H5z" />
      <path d="M4 8l15-3" />
    </>
  ),
  'pattern-spotter': (
    <>
      <circle cx="7" cy="7" r="1.6" fill="currentColor" />
      <circle cx="12" cy="7" r="1.6" />
      <circle cx="17" cy="7" r="1.6" fill="currentColor" />
      <circle cx="7" cy="12" r="1.6" />
      <circle cx="12" cy="12" r="1.6" fill="currentColor" />
      <circle cx="17" cy="12" r="1.6" />
      <circle cx="7" cy="17" r="1.6" fill="currentColor" />
      <circle cx="12" cy="17" r="1.6" />
      <circle cx="17" cy="17" r="1.6" fill="currentColor" />
    </>
  ),
  'tool-belt': (
    <>
      <circle cx="15.5" cy="8.5" r="3.5" />
      <path d="M13 11l-8 8" />
      <path d="M15.5 8.5l3.5-3.5" />
    </>
  ),
  'fair-player': (
    <>
      <path d="M12 4v16M7 20h10M5 8h14" />
      <path d="M5 8l-2.5 6h5zM19 8l-2.5 6h5z" />
    </>
  ),
  'sharp-eye': (
    <>
      <circle cx="10.5" cy="10.5" r="5.5" />
      <path d="M15 15l5 5" />
    </>
  ),
  'prompt-smith': (
    <>
      <path d="M5 19l1-4L16 5l3 3L9 18z" />
      <path d="M14 7l3 3" />
    </>
  ),
  'perfect-score': <path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8-5.2-2.8-5.2 2.8 1-5.8-4.3-4.1 5.9-.8z" />,
  'on-a-roll': <path d="M13 3L5 13h6l-1 8 8-10h-6z" />,
  'word-nerd': (
    <>
      <path d="M12 6c-2-1.3-5-1.5-8-1v13c3-.5 6-.3 8 1 2-1.3 5-1.5 8-1V5c-3-.5-6-.3-8 1z" />
      <path d="M12 6v13" />
    </>
  ),
  'good-call': (
    <>
      <circle cx="12" cy="12" r="8" />
      <path d="M15.5 8.5l-2 5-5 2 2-5z" />
    </>
  ),
  lockbox: (
    <>
      <path d="M6 11h12v9H6z" />
      <path d="M9 11V8a3 3 0 0 1 6 0v3" />
    </>
  ),
  graduate: (
    <>
      <path d="M2.5 9.5L12 5l9.5 4.5L12 14z" />
      <path d="M6.5 11.5V16c3 2 8 2 11 0v-4.5" />
    </>
  ),
}

export interface PinBadgeProps {
  id: BadgeId
  earned?: boolean
  size?: number
  className?: string
}

export function PinBadge({ id, earned = true, size = 48, className }: PinBadgeProps) {
  const hue = HUES[id] ?? 'a'
  const solid = SOLID_DISC[hue]
  return (
    <svg
      viewBox="0 0 48 48"
      width={size}
      height={size}
      aria-hidden="true"
      focusable="false"
      data-pin={id}
      data-earned={earned ? 'true' : 'false'}
      className={cn('shrink-0', HUE_CLASS[hue], !earned && 'opacity-40', className)}
    >
      <circle
        cx="24"
        cy="24"
        r="22"
        fill={earned ? (solid ?? 'currentColor') : 'none'}
        fillOpacity={earned ? (solid ? 1 : 0.14) : 0}
        stroke="currentColor"
        strokeWidth={1.5}
        strokeDasharray={earned ? undefined : '4 4'}
      />
      <g
        transform="translate(12 12)"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.7}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {ICONS[id]}
      </g>
    </svg>
  )
}
