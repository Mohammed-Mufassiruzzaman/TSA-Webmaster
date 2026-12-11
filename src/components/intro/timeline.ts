// Timeline of the first-visit intro, in milliseconds from mount.
// The box fades in (0 to 200), shakes in three bursts (200 to 1200), pops its lid (1200),
// dives into the box (1350 to 2000) so the dark inside fills the screen,
// and the home page opens out of the dark (2000 to 2600).
// Only transform, opacity and clip-path are animated.

export const INTRO_END = 2600
const SHAKE_AT = 200
const POP_AT = 1200
const DIVE_AT = 1350
const DIVE_LEN = 650
const HOLE_AT = 2000
const BOX_LENGTH = 1450
const DIVE_SCALE = 14

const SPRING = 'cubic-bezier(.3,1.6,.5,1)'
const OUT = 'cubic-bezier(.2,.8,.2,1)'
const WOBBLE = 'cubic-bezier(.45,0,.55,1)'
const DIVE = 'cubic-bezier(.7,0,.2,1)'

// Light rays fan out from the opening, in degrees (0 points down, 180 points up).
export const RAY_ANGLES = [125, 150, 180, 210, 235]

// Confetti squares, in colour order. Rendered by the component; animated here.
export const CONFETTI: string[] = Array.from({ length: 22 }, (_, i) => ['lemon', 'cobalt', 'white'][i % 3])

// Shake bursts: start and length (ms after SHAKE_AT), strength in degrees, hop height and squash (in vmin).
// Each burst is stronger than the one before it, with a pause between bursts.
const BURSTS = [
  { at: 0, len: 300, deg: 4.5, hop: 0.35, squash: 0.03 },
  { at: 400, len: 300, deg: 5.5, hop: 0.5, squash: 0.04 },
  { at: 760, len: 240, deg: 7, hop: 0.75, squash: 0.06 },
]

// One burst in five steps: [rotation, sideways, height] as shares of the burst, and whether the box lands (squashes).
const SHAPE: [number, number, number, boolean][] = [
  [-1, -0.5, -1, false],
  [0.8, 0.6, 0, true],
  [-0.9, -0.5, -0.7, false],
  [0.5, 0.3, 0, true],
  [0, 0, 0, false],
]

type Pose = { rot: number; x: number; y: number; sx: number; sy: number }
type Key = { t: number; pose: Pose; ease: string }

const REST: Pose = { rot: 0, x: 0, y: 0, sx: 1, sy: 1 }

// Sideways travel stays under 8 px at every size: the largest x is 7 degrees x 0.06 x 0.6 = 0.25 vmin.
function boxKeys(): Key[] {
  const keys: Key[] = [{ t: 0, pose: REST, ease: WOBBLE }]
  for (const b of BURSTS) {
    SHAPE.forEach(([rot, x, y, lands], k) => {
      const t = SHAKE_AT + b.at + (b.len * (k + 1)) / SHAPE.length
      const sq = lands ? b.squash : 0
      keys.push({
        t,
        pose: { rot: rot * b.deg, x: x * b.deg * 0.06, y: y * b.hop, sx: 1 + sq, sy: 1 - sq },
        ease: WOBBLE,
      })
    })
  }
  // Pop: the box squashes down, springs up and settles.
  keys.push({ t: POP_AT + 70, pose: { ...REST, sx: 1.07, sy: 0.88 }, ease: OUT })
  keys.push({ t: POP_AT + 150, pose: { ...REST, y: -0.6, sx: 0.96, sy: 1.06 }, ease: OUT })
  keys.push({ t: BOX_LENGTH, pose: REST, ease: OUT })
  return keys
}

// Deterministic pseudo-random value in [0, 1), so every run lays out the confetti the same way.
function hash(n: number): number {
  const x = Math.sin(n * 12.9898) * 43758.5453
  return x - Math.floor(x)
}

function holePath(cx: number, cy: number, r: number, w: number, h: number): string {
  const rr = Math.max(r, 0.01)
  return `path(evenodd, "M0 0H${w}V${h}H0Z M${cx - rr} ${cy}A${rr} ${rr} 0 1 0 ${cx + rr} ${cy}A${rr} ${rr} 0 1 0 ${cx - rr} ${cy}Z")`
}

function circleAt(cx: number, cy: number, r: number): string {
  return `circle(${Math.max(r, 0)}px at ${cx}px ${cy}px)`
}

export type Playback = { cancel: () => void }

// Plays the intro inside `root`, then calls onDone once the home page is fully showing.
export function playIntro(root: HTMLElement, onDone: () => void): Playback {
  const part = (name: string) => root.querySelector<HTMLElement>(`[data-intro-part="${name}"]`)
  const box = part('box')
  const lid = part('lid')
  const shadow = part('shadow')
  const piece = part('piece')
  const paper = part('paper')
  const dark = part('dark')
  const anims: Animation[] = []
  const timers: number[] = []

  if (!box || !lid || !shadow || !piece || !paper || !dark) return { cancel: () => {} }

  anims.push(piece.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, easing: OUT }))

  // The box shakes, squashes and springs up. The shadow reacts to each hop.
  const keys = boxKeys()
  anims.push(
    box.animate(
      keys.map((k) => ({
        offset: k.t / BOX_LENGTH,
        transform: `translate(${k.pose.x}vmin, ${k.pose.y}vmin) rotate(${k.pose.rot}deg) scale(${k.pose.sx}, ${k.pose.sy})`,
        easing: k.ease,
      })),
      { duration: BOX_LENGTH, fill: 'both' },
    ),
  )
  anims.push(
    shadow.animate(
      keys.map((k) => ({
        offset: k.t / BOX_LENGTH,
        transform: `scale(${1 + k.pose.y * 0.12 + (1 - k.pose.sy) * 1.5})`,
        easing: k.ease,
      })),
      { duration: BOX_LENGTH, fill: 'both' },
    ),
  )

  // The lid springs up past its mark, settles, then flies off and fades.
  anims.push(
    lid.animate(
      [
        { offset: 0, transform: 'translate(0px, 0px) rotate(0deg)', opacity: 1, easing: SPRING },
        { offset: 0.7, transform: 'translate(-14px, -180px) rotate(-34deg)', opacity: 1, easing: 'ease-in' },
        { offset: 1, transform: 'translate(-22px, -230px) rotate(-46deg)', opacity: 0 },
      ],
      { duration: 700, delay: POP_AT, fill: 'both' },
    ),
  )

  // Light rays fan out from the opening, past the edge of the box, and fade out before the dive ends.
  root.querySelectorAll<HTMLElement>('[data-angle]').forEach((ray, i) => {
    const a = ray.dataset.angle ?? '180'
    anims.push(
      ray.animate(
        [
          { transform: `rotate(${a}deg) scaleY(0)`, opacity: 1 },
          { offset: 0.45, transform: `rotate(${a}deg) scaleY(1)`, opacity: 1 },
          { transform: `rotate(${a}deg) scaleY(1)`, opacity: 0 },
        ],
        { duration: 700, delay: POP_AT + i * 30, easing: OUT, fill: 'both' },
      ),
    )
  })

  // Confetti bursts outward over the screen, 30 to 40 vmin, and fades before the dive ends.
  root.querySelectorAll<HTMLElement>('[data-dot]').forEach((dot, i) => {
    const r1 = hash(i * 2 + 1)
    const r2 = hash(i * 2 + 2)
    const angle = ((-90 + (r1 * 2 - 1) * 80) * Math.PI) / 180
    const dist = 30 + r2 * 10
    const dx = Math.cos(angle) * dist
    const dy = Math.sin(angle) * dist
    const spin = (r1 - 0.5) * 540
    anims.push(
      dot.animate(
        [
          { offset: 0, transform: 'translate(0vmin, 0vmin) rotate(0deg)', opacity: 0, easing: OUT },
          { offset: 0.06, transform: 'translate(0vmin, 0vmin) rotate(0deg)', opacity: 1, easing: OUT },
          { offset: 0.6, transform: `translate(${dx}vmin, ${dy}vmin) rotate(${spin}deg)`, opacity: 1, easing: 'ease-in' },
          { offset: 1, transform: `translate(${dx * 1.04}vmin, ${dy + 4}vmin) rotate(${spin * 1.3}deg)`, opacity: 0 },
        ],
        { duration: 700, delay: POP_AT + r2 * 60, fill: 'both' },
      ),
    )
  })

  // Dive: the box scales up fast from its mouth. The dark inside grows from the same point until it covers the screen.
  const mouthRect = piece.getBoundingClientRect()
  const mx = mouthRect.left + mouthRect.width / 2
  const my = mouthRect.top + mouthRect.height * 0.36
  const w = window.innerWidth
  const h = window.innerHeight
  const reachFromMouth = Math.hypot(Math.max(mx, w - mx), Math.max(my, h - my)) + 2
  const reachFromCentre = Math.hypot(w / 2, h / 2) + 2

  anims.push(
    piece.animate([{ transform: 'scale(1)' }, { transform: `scale(${DIVE_SCALE})` }], {
      delay: DIVE_AT,
      duration: DIVE_LEN,
      easing: DIVE,
      fill: 'forwards',
    }),
  )
  // The box is hidden once the dark covers the screen, so nothing of it sits over the page.
  anims.push(
    piece.animate([{ opacity: 1 }, { offset: 0.9, opacity: 1 }, { opacity: 0 }], {
      delay: DIVE_AT,
      duration: DIVE_LEN,
      easing: 'linear',
      fill: 'forwards',
    }),
  )
  anims.push(
    dark.animate([{ clipPath: circleAt(mx, my, 0) }, { clipPath: circleAt(mx, my, reachFromMouth) }], {
      delay: DIVE_AT,
      duration: DIVE_LEN,
      easing: DIVE,
      fill: 'forwards',
    }),
  )

  // Reveal: the dark and the paper both open a hole from the centre of the screen. The home page shows through it.
  const reveal = dark.animate(
    [{ clipPath: holePath(w / 2, h / 2, 0.01, w, h) }, { clipPath: holePath(w / 2, h / 2, reachFromCentre, w, h) }],
    { delay: HOLE_AT, duration: INTRO_END - HOLE_AT, easing: OUT, fill: 'forwards' },
  )
  anims.push(reveal)
  anims.push(
    paper.animate(
      [{ clipPath: holePath(w / 2, h / 2, 0.01, w, h) }, { clipPath: holePath(w / 2, h / 2, reachFromCentre, w, h) }],
      { delay: HOLE_AT, duration: INTRO_END - HOLE_AT, easing: OUT, fill: 'forwards' },
    ),
  )

  timers.push(window.setTimeout(() => root.classList.add('is-revealing'), DIVE_AT))
  reveal.finished.then(onDone, () => {
    /* cancelled by a skip or unmount */
  })

  return {
    cancel: () => {
      timers.forEach((t) => window.clearTimeout(t))
      anims.forEach((a) => a.cancel())
    },
  }
}
