import { motion, useScroll, useSpring } from 'motion/react'

// A 2px bar under the sticky header that fills as the reader scrolls the page.
export default function ReadingProgress({ color }: { color: string }) {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, { stiffness: 220, damping: 40, restDelta: 0.001 })
  return (
    <motion.div
      aria-hidden="true"
      className="fixed inset-x-0 top-16 z-40 h-0.5 origin-left"
      style={{ scaleX, background: color }}
    />
  )
}
