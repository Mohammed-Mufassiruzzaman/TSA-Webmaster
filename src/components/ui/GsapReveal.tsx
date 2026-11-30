import { useRef, type ReactNode } from 'react'
import { useGSAP } from '@gsap/react'
import { EASE_OUT, MOTION_OK, REVEAL, gsap } from '@/lib/gsap'

// Fades in and lifts the direct children of this block, once, when it first scrolls into view.
// Inline styles are cleared at the end so hover transforms still work.
export default function GsapReveal({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const el = ref.current
      if (!el) return
      const mm = gsap.matchMedia()
      mm.add(MOTION_OK, () => {
        gsap.from(el.children, {
          opacity: 0,
          y: REVEAL.y,
          duration: REVEAL.duration,
          stagger: REVEAL.stagger,
          ease: EASE_OUT,
          clearProps: 'transform,opacity',
          scrollTrigger: { trigger: el, start: 'top 85%', once: true },
        })
      })
      return () => mm.revert()
    },
    { scope: ref },
  )

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  )
}
