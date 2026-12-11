import { useEffect, useRef } from 'react'
import { animate, createTimeline, stagger, svg } from 'animejs'
import { useInView, useReducedMotion } from 'motion/react'
import type { ModuleId } from '@/lib/course'
import { cn } from '@/lib/utils'

// A module glyph drawn in code: an animated SVG, 220 by 150. Reused on the Learn page.
// Anime.js builds one paused timeline per glyph. It plays only while the glyph is on screen,
// and under reduced motion the final drawing stays still.

type Playable = { play: () => unknown; pause: () => unknown; revert: () => unknown }

const M1 = '#1f45e0'
const M2 = '#0b1020'
const M3 = '#138a5b'
const INK = '#0b1020'
const SOFT = '#1f45e0'

const LABEL: Record<ModuleId, string> = {
  foundations: 'Fourteen dots split into two groups by a sweeping dashed line',
  toolkit: 'Four prompt lines typing in one after another, with a blinking caret',
  ethics: 'A short bar rising to meet a dashed goal line, next to a tall bar',
}

// Toolkit: four prompt lines of different lengths, and where the caret ends after each one.
const PROMPT_WIDTHS = [150, 108, 170, 88]
const PROMPT_ROW = 30

// One element from a glyph. A missing part is a bug in this file, so fail loudly.
const one = <T extends Element>(root: ParentNode, selector: string): T => {
  const node = root.querySelector<T>(selector)
  if (!node) throw new Error(`ModuleGlyph is missing ${selector}`)
  return node
}

const LEFT_COLS = [22, 51, 80, 109]
const RIGHT_COLS = [138, 167, 196]
const DOT_ROWS = [52, 96]

function buildFoundations(root: SVGSVGElement): Playable[] {
  const draw = svg.createDrawable(root.querySelectorAll('.glyph-draw'))
  const dots = root.querySelectorAll('.glyph-dot')
  const line = one(root, '.glyph-sweep')
  const left = one(root, '.glyph-a')
  const right = one(root, '.glyph-b')

  const intro = createTimeline({ autoplay: false })
  intro.add(draw, { draw: ['0 0', '0 1'], duration: 900, ease: 'outQuart' }, 0)
  intro.add(dots, { opacity: [0, 1], scale: [0.6, 1], duration: 500, ease: 'outQuart', delay: stagger(40) }, 200)

  const sweep = animate(line, {
    translateX: [-90, 90],
    duration: 2600,
    ease: 'inOutSine',
    loop: true,
    alternate: true,
    autoplay: false,
  })
  const splitLeft = animate(left, {
    translateX: [0, -9],
    duration: 2600,
    ease: 'inOutSine',
    loop: true,
    alternate: true,
    autoplay: false,
  })
  const splitRight = animate(right, {
    translateX: [0, 9],
    duration: 2600,
    ease: 'inOutSine',
    loop: true,
    alternate: true,
    autoplay: false,
  })
  return [intro, sweep, splitLeft, splitRight]
}

function buildToolkit(root: SVGSVGElement): Playable[] {
  const draw = svg.createDrawable(root.querySelectorAll('.glyph-draw'))
  const bars = root.querySelectorAll('.glyph-bar-x')
  const caret = one(root, '.glyph-caret')

  const typing = createTimeline({ autoplay: false, loop: true, loopDelay: 1400 })
  typing.add(draw, { draw: ['0 0', '0 1'], duration: 700, ease: 'outQuart' }, 0)
  PROMPT_WIDTHS.forEach((width, i) => {
    const at = 200 + i * 480
    typing.add(bars[i], { scaleX: [0, 1], duration: 520, ease: 'outQuart' }, at)
    typing.add(
      caret,
      { translateX: width + 6, translateY: i * PROMPT_ROW, duration: 480, ease: 'outQuart' },
      at + 60,
    )
  })

  const blink = animate(caret, {
    opacity: [1, 0],
    duration: 530,
    ease: 'linear',
    loop: true,
    alternate: true,
    autoplay: false,
  })
  return [typing, blink]
}

function buildEthics(root: SVGSVGElement): Playable[] {
  const draw = svg.createDrawable(root.querySelectorAll('.glyph-draw'))
  const tall = one(root, '.glyph-tall')
  const short = one(root, '.glyph-short')
  const goal = one(root, '.glyph-goal')

  const intro = createTimeline({ autoplay: false })
  intro.add(draw, { draw: ['0 0', '0 1'], duration: 900, ease: 'outQuart' }, 0)
  intro.add(tall, { scaleY: [0, 1], duration: 800, ease: 'outQuart' }, 150)
  intro.add(goal, { opacity: [0, 1], duration: 400, ease: 'outQuad' }, 500)

  const rise = animate(short, {
    scaleY: [0.45, 1],
    duration: 1600,
    ease: 'inOutSine',
    loop: true,
    alternate: true,
    loopDelay: 700,
    autoplay: false,
  })
  return [intro, rise]
}

const BUILD: Record<ModuleId, (root: SVGSVGElement) => Playable[]> = {
  foundations: buildFoundations,
  toolkit: buildToolkit,
  ethics: buildEthics,
}

export function ModuleGlyph({ id, className }: { id: ModuleId; className?: string }) {
  const ref = useRef<SVGSVGElement>(null)
  const reduce = useReducedMotion()
  const inView = useInView(ref, { amount: 0.4 })
  const parts = useRef<Playable[]>([])

  useEffect(() => {
    const root = ref.current
    if (!root || reduce) return
    const built = BUILD[id](root)
    parts.current = built
    return () => {
      built.forEach((part) => part.revert())
      parts.current = []
    }
  }, [id, reduce])

  useEffect(() => {
    parts.current.forEach((part) => (inView ? part.play() : part.pause()))
  }, [inView])

  return (
    <svg
      ref={ref}
      viewBox="0 0 220 150"
      role="img"
      aria-label={LABEL[id]}
      className={cn('h-auto w-full max-w-[220px] overflow-visible', className)}
      fill="none"
    >
      <path className="glyph-draw" d="M14 140 H206" stroke={INK} strokeOpacity={0.22} strokeWidth={1} />

      {id === 'foundations' ? (
        <>
          <g className="glyph-a">
            {DOT_ROWS.flatMap((y) =>
              LEFT_COLS.map((x) => <circle key={`a-${x}-${y}`} className="glyph-dot" cx={x} cy={y} r={5.5} fill={M1} />),
            )}
          </g>
          <g className="glyph-b">
            {DOT_ROWS.flatMap((y) =>
              RIGHT_COLS.map((x) => (
                <circle key={`b-${x}-${y}`} className="glyph-dot" cx={x} cy={y} r={5.5} fill={SOFT} />
              )),
            )}
          </g>
          <line
            className="glyph-sweep"
            x1={110}
            x2={110}
            y1={14}
            y2={132}
            stroke={INK}
            strokeOpacity={0.55}
            strokeDasharray="4 5"
            strokeWidth={1.25}
          />
        </>
      ) : null}

      {id === 'toolkit' ? (
        <>
          {PROMPT_WIDTHS.map((width, i) => (
            <rect
              key={width}
              className="glyph-bar-x"
              x={24}
              y={24 + i * PROMPT_ROW}
              width={width}
              height={16}
              rx={8}
              fill={M2}
              fillOpacity={0.9}
            />
          ))}
          <rect className="glyph-caret" x={24} y={22} width={3} height={20} rx={1.5} fill={INK} />
        </>
      ) : null}

      {id === 'ethics' ? (
        <>
          <rect
            className="glyph-bar-y glyph-tall"
            x={56}
            y={28}
            width={46}
            height={112}
            rx={8}
            fill={M3}
            fillOpacity={0.4}
          />
          <rect className="glyph-bar-y glyph-short" x={124} y={76} width={46} height={64} rx={8} fill={M3} />
          <line
            className="glyph-goal"
            x1={18}
            x2={202}
            y1={76}
            y2={76}
            stroke={M3}
            strokeDasharray="5 5"
            strokeWidth={1.25}
          />
        </>
      ) : null}
    </svg>
  )
}

export default ModuleGlyph
