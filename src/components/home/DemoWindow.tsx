import { useRef, type PointerEvent } from 'react'
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'motion/react'
import BorderGlow from '@/components/reactbits/BorderGlow'
import { NextWord } from '@/components/activities'

const EASE_OUT = [0.23, 1, 0.32, 1] as const
const TILT = { stiffness: 140, damping: 22, mass: 0.6 }

// A product window with the live NextWord demo inside. It tilts up to 4 degrees toward a fine pointer.
export default function DemoWindow() {
  const reduce = useReducedMotion()
  const ref = useRef<HTMLDivElement>(null)
  const px = useMotionValue(0.5)
  const py = useMotionValue(0.5)
  const rotateX = useSpring(useTransform(py, [0, 1], [4, -4]), TILT)
  const rotateY = useSpring(useTransform(px, [0, 1], [-4, 4]), TILT)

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
    <motion.div
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.9, delay: 0.5, ease: EASE_OUT }}
      style={reduce ? undefined : { rotateX, rotateY, transformPerspective: 1400 }}
      className="mx-auto w-full max-w-[1000px]"
    >
      <BorderGlow
        glowColor="225 100% 71%"
        backgroundColor="#0f1117"
        borderRadius={20}
        colors={['#6b8cff', '#a9bcff', '#6b8cff']}
        fillOpacity={0.6}
        glowIntensity={0.8}
        glowRadius={36}
        className="rounded-[20px] border-line bg-surface"
      >
        <div className="flex items-center gap-2 border-b border-line px-5 py-3.5">
          <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-line-2" />
          <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-line-2" />
          <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-line-2" />
          <span className="ml-3 font-mono text-[13px] text-fg-3">next-word-predictor</span>
        </div>
        <div className="demo-window p-4 md:p-7">
          <NextWord
            lessonKey="home"
            mode="teaser"
            title="Try it: a tiny language model"
            hint="A chatbot writes by guessing the next word, again and again. Pick four words and see what this one builds."
          />
        </div>
      </BorderGlow>
    </motion.div>
  )
}
