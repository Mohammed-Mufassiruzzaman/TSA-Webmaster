import { useEffect, useRef, useState } from 'react'
import { animate, useReducedMotion } from 'motion/react'

// Counts a number from its last shown value to `target`. With reduced motion it jumps.
export function useAnimatedNumber(target: number, duration = 0.45): number {
  const reduced = useReducedMotion()
  const shown = useRef(target)
  const [value, setValue] = useState(target)

  useEffect(() => {
    if (reduced || shown.current === target) {
      shown.current = target
      setValue(target)
      return
    }
    const controls = animate(shown.current, target, {
      duration,
      ease: [0.23, 1, 0.32, 1],
      onUpdate: (v) => {
        shown.current = v
        setValue(v)
      },
    })
    return () => controls.stop()
  }, [target, duration, reduced])

  return value
}
