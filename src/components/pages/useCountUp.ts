import { useEffect, useRef, useState } from 'react'
import { animate, useReducedMotion } from 'motion/react'

// Counts a number up to `target`, from the last value shown. Reduced motion jumps.
export function useCountUp(target: number, duration = 1.1): number {
  const reduce = useReducedMotion()
  const [shown, setShown] = useState(target)
  const from = useRef(target)

  useEffect(() => {
    if (reduce || from.current === target) {
      from.current = target
      setShown(target)
      return
    }
    const controls = animate(from.current, target, {
      duration,
      ease: [0.23, 1, 0.32, 1],
      onUpdate: (v) => setShown(Math.round(v)),
      onComplete: () => {
        from.current = target
      },
    })
    return () => controls.stop()
  }, [target, duration, reduce])

  return shown
}
