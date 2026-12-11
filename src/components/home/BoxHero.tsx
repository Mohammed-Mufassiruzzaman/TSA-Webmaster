import { useRef, type PointerEvent } from 'react'
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'motion/react'
import { NextWord } from '@/components/activities'

const EASE_OUT = [0.23, 1, 0.32, 1] as const
const TILT = { stiffness: 140, damping: 22, mass: 0.6 }
const MAX_TILT = 6

// The open box, drawn in SVG. It is split into two layers so the predictor can rise out of it:
// the back layer (back flap and the inside of the box) sits behind the card, and the front layer
// (walls, side flaps, label) sits in front, so the front of the box overlaps the bottom of the card.
// Sizes below are in cqw, the width of the outer container, so the box and card scale together.
const VIEW = '30 0 500 470'

function BackLayer() {
  return (
    <svg viewBox={VIEW} aria-hidden="true" focusable="false" className="col-start-1 row-start-1 block h-auto w-full self-end">
      <defs>
        <clipPath id="home-box-rim">
          <polygon points="250,270 466.5,145 310.6,55 94.1,180" />
        </clipPath>
      </defs>
      <g transform="translate(0 70)">
        <polygon
          points="94.1,180 310.6,55 281,-56 64.5,69"
          fill="#E3C99C"
          stroke="#8A6A3E"
          strokeWidth="1"
          strokeLinejoin="round"
          className="home-flap home-flap-back"
        />
        <polygon points="250,270 466.5,145 310.6,55 94.1,180" fill="#3E2A16" />
        <g clipPath="url(#home-box-rim)">
          <polygon points="94.1,180 310.6,55 310.6,135 94.1,260" fill="#6A4A28" />
          <polygon points="94.1,180 250,270 250,190 94.1,260" fill="#55391E" />
        </g>
      </g>
    </svg>
  )
}

function FrontLayer() {
  return (
    <svg
      viewBox={VIEW}
      role="img"
      aria-label="An open cardboard box with a packing label that reads: Lot 09-12. Contents: 1 language model, 3 modules, 9 lessons."
      className="relative z-20 col-start-1 row-start-1 block h-auto w-full self-end"
    >
      <defs>
        <radialGradient id="home-box-contact" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#0B1020" stopOpacity="0.4" />
          <stop offset="1" stopColor="#0B1020" stopOpacity="0" />
        </radialGradient>
      </defs>
      <g transform="translate(0 70)">
        <ellipse cx="300" cy="384" rx="240" ry="20" fill="url(#home-box-contact)" />

        {/* Outer walls: the left face in shade, the front face in kraft light. */}
        <polygon points="250,380 94.1,290 94.1,180 250,270" fill="#A67C48" />
        <polygon points="250,380 466.5,255 466.5,145 250,270" fill="#C9A36A" />

        {/* Corrugation: flute lines run across each face, following the face's own plane. */}
        <g transform="matrix(0.866 -0.5 0 1 250 380)" stroke="#5A3C18" strokeOpacity="0.14" strokeWidth="0.8">
          {[6, 12, 18, 24, 30, 36, 42, 48, 54, 60, 66, 72, 78, 84, 90, 96, 102].map((v) => (
            <line key={v} x1="0" y1={-v} x2="250" y2={-v} />
          ))}
        </g>
        <g transform="matrix(-0.866 -0.5 0 1 250 380)" stroke="#3E2A16" strokeOpacity="0.16" strokeWidth="0.8">
          {[6, 12, 18, 24, 30, 36, 42, 48, 54, 60, 66, 72, 78, 84, 90, 96, 102].map((v) => (
            <line key={v} x1="0" y1={-v} x2="180" y2={-v} />
          ))}
        </g>
        <line x1="250" y1="270" x2="466.5" y2="145" stroke="#E6CB98" strokeWidth="2" />
        <line x1="250" y1="270" x2="250" y2="380" stroke="#8A6A3E" strokeWidth="1" strokeOpacity="0.6" />

        {/* Side flap on the left, opened outward. */}
        <polygon
          points="94.1,180 250,270 206.7,208.4 50.8,118.4"
          fill="#D2AD73"
          stroke="#8A6A3E"
          strokeWidth="1"
          strokeLinejoin="round"
          className="home-flap home-flap-left"
        />
        {/* Front flap, tipped toward the viewer. It overlaps the bottom of the predictor card. */}
        <polygon
          points="250,270 466.5,145 509.8,83.4 293.3,208.4"
          fill="#D9B47E"
          stroke="#8A6A3E"
          strokeWidth="1"
          strokeLinejoin="round"
        />

        {/* Packing label, laid flat on the front face. Local x runs along the width, local y runs down the face. */}
        <g transform="matrix(0.866 -0.5 0 1 250 380)">
          <rect x="40" y="-64" width="150" height="46" fill="#FFFFFF" stroke="#0B1020" strokeOpacity="0.45" strokeWidth="0.8" />
          <text x="50" y="-50" fontFamily="var(--font-mono)" fontSize="9" fill="#0B1020">Lot 09-12</text>
          <text x="50" y="-41" fontFamily="var(--font-mono)" fontSize="7" fill="#3B4256">Contents: 1 language model,</text>
          <text x="50" y="-33" fontFamily="var(--font-mono)" fontSize="7" fill="#3B4256">3 modules, 9 lessons</text>
          <rect className="home-ambient-bar" x="50" y="-25" width="44" height="3" fill="#1F45E0" />
          <rect className="home-ambient-bar" x="100" y="-25" width="28" height="3" fill="#1F45E0" />
          <rect className="home-ambient-bar" x="132" y="-25" width="18" height="3" fill="#0B1020" />
          <rect className="home-ambient-bar" x="154" y="-25" width="10" height="3" fill="#0B1020" />
        </g>
      </g>
    </svg>
  )
}

// The predictor card, with a kraft packing-label tab. Its bottom edge sits inside the box opening.
export default function BoxHero() {
  const reduce = useReducedMotion()
  const ref = useRef<HTMLDivElement>(null)
  const px = useMotionValue(0.5)
  const py = useMotionValue(0.5)
  const rotateX = useSpring(useTransform(py, [0, 1], [MAX_TILT, -MAX_TILT]), TILT)
  const rotateY = useSpring(useTransform(px, [0, 1], [-MAX_TILT, MAX_TILT]), TILT)

  const onMove = (event: PointerEvent<HTMLDivElement>) => {
    if (reduce || event.pointerType !== 'mouse' || !ref.current) return
    const rect = ref.current.getBoundingClientRect()
    px.set((event.clientX - rect.left) / rect.width)
    py.set((event.clientY - rect.top) / rect.height)
  }

  const onLeave = () => {
    px.set(0.5)
    py.set(0.5)
  }

  return (
    <div className="w-full max-w-[520px] mx-auto [container-type:inline-size]">
      <motion.div
        ref={ref}
        onPointerMove={onMove}
        onPointerLeave={onLeave}
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, delay: 0.5, ease: EASE_OUT }}
        style={reduce ? undefined : { rotateX, rotateY, transformPerspective: 1200 }}
        className="home-box grid grid-cols-1 grid-rows-1"
      >
        <BackLayer />
        <div className="relative z-10 col-start-1 row-start-1 mx-3 mb-[54cqw] self-end rounded-[4px] border border-line-2 bg-white px-4 pt-6 pb-4 md:mx-6 md:px-5">
          <span className="absolute -top-3 left-4 bg-kraft px-2.5 py-1 font-mono text-[13px] text-ink">
            Try it: a tiny language model
          </span>
          <div className="demo-window">
            <NextWord
              lessonKey="home"
              mode="teaser"
              title="Try it: a tiny language model"
              hint="A chatbot writes by guessing the next word, again and again. Pick four words and see what this one builds."
            />
          </div>
        </div>
        <FrontLayer />
      </motion.div>
    </div>
  )
}
