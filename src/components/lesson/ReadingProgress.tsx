import { motion, useScroll, useSpring } from 'motion/react'

// A bar under the sticky header that fills as the reader scrolls the lesson.
// Lemon is a fill, so the bar has an ink edge to stay visible on the paper.
export default function ReadingProgress({ color }: { color: string }) {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, { stiffness: 220, damping: 40, restDelta: 0.001 })
  return (
    <div aria-hidden="true" className="fixed inset-x-0 top-16 z-40 h-2 border-b border-ink bg-paper">
      <motion.div className="h-full origin-left" style={{ scaleX, background: color }} />
    </div>
  )
}
