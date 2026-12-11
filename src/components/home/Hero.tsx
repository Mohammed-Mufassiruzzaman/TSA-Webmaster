import { useEffect, useState } from 'react'
import { motion } from 'motion/react'
import Container from '@/components/ui/Container'
import Button from '@/components/ui/Button'
import BlurWords from '@/components/ui/BlurWords'
import { INTRO_DONE_EVENT, introQueued } from '@/components/intro/gate'
import BoxHero from './BoxHero'
import StartButton from './StartButton'

const EASE_OUT = [0.23, 1, 0.32, 1] as const

// The copy rises in. Each headline brick starts a quarter second after the one above it,
// and the words inside a brick come up out of a blur one after the other.
const rise = (delay: number) => ({
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.75, delay, ease: EASE_OUT },
})

// Each line sits on its own colour brick and steps right, like the flaps of a box.
// The bricks wrap inside their own line, so a narrow phone never scrolls sideways.
export default function Hero() {
  // On the first visit the intro covers the page, so the headline waits until the intro is gone.
  const [waitForIntro, setWaitForIntro] = useState(introQueued)

  useEffect(() => {
    if (!waitForIntro) return
    const done = () => setWaitForIntro(false)
    window.addEventListener(INTRO_DONE_EVENT, done)
    return () => window.removeEventListener(INTRO_DONE_EVENT, done)
  }, [waitForIntro])

  const play = !waitForIntro

  return (
    <section className="overflow-x-clip">
      <Container className="grid items-center gap-14 pt-10 pb-16 md:pt-12 md:pb-20 lg:min-h-[calc(100svh-4rem)] lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-10 lg:py-8">
        <div>
          <h1 className="text-[clamp(2.75rem,5.2vw,5.6rem)] leading-[0.92] font-medium tracking-[-0.05em] text-fg">
            <span className="block">
              <span className="inline-block max-w-full lg:whitespace-nowrap bg-white px-[0.14em] py-[0.02em] text-ink">
                <BlurWords text="How AI works." stepDuration={0.7} play={play} />
              </span>
            </span>
            <span className="mt-[0.04em] block pl-[0.3em]">
              <span className="inline-block max-w-full lg:whitespace-nowrap bg-lemon px-[0.14em] py-[0.02em] text-ink">
                <BlurWords text="How to use it." stepDuration={0.7} delay={0.25} play={play} />
              </span>
            </span>
            <span className="mt-[0.04em] block pl-[0.6em]">
              <span className="inline-block max-w-full lg:whitespace-nowrap bg-ink px-[0.14em] py-[0.02em] text-white">
                <BlurWords text="When not to." stepDuration={0.7} delay={0.5} play={play} />
              </span>
            </span>
          </h1>

          <motion.p className="mt-8 max-w-[40ch] text-[17px] leading-[1.55] tracking-[-0.01em] text-fg-2 md:text-[19px]" {...rise(0.36)}>
            Nine lessons, about ten minutes each.
          </motion.p>

          <motion.div className="mt-10 flex flex-wrap items-center gap-3" {...rise(0.46)}>
            <StartButton />
            <Button variant="ghost" size="lg" href="/learn">
              See all lessons
            </Button>
          </motion.div>
        </div>

        <BoxHero />
      </Container>
    </section>
  )
}
