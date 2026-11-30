import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

// Registers GSAP plugins once, when the app loads.
gsap.registerPlugin(ScrollTrigger)

// Shared motion settings. Entrances use an ease-out curve, move 12 to 16 px,
// take 500 to 700 ms and stagger by 50 to 60 ms.
export const EASE_OUT = 'power3.out'

export const REVEAL = { y: 16, duration: 0.6, stagger: 0.06 } as const
export const PIN = { y: 12, duration: 0.5, stagger: 0.05 } as const

// Animations run only when this query matches. Under reduced motion, content shows at once.
export const MOTION_OK = '(prefers-reduced-motion: no-preference)'

export { gsap, ScrollTrigger }
