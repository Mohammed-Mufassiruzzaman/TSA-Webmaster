import { motion, useReducedMotion } from 'motion/react'
import { ChevronDown } from 'lucide-react'
import LightRays from '@/components/reactbits/LightRays'
import ShinyText from '@/components/reactbits/ShinyText'
import BlurText from '@/components/reactbits/BlurText'
import RotatingText from '@/components/reactbits/RotatingText'
import Button from '@/components/ui/Button'
import Container from '@/components/ui/Container'
import DemoWindow from './DemoWindow'
import StartButton from './StartButton'

const EASE_OUT = [0.23, 1, 0.32, 1] as const
const WORDS = ['prediction.', 'patterns.', 'probability.', 'training data.']

// Entrance order: pill 0ms, line 1 80ms, line 2 220ms, sub 360ms, CTAs 460ms.
const rise = (delay: number) => ({
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.75, delay, ease: EASE_OUT },
})

export default function Hero() {
  // WebGL is skipped under reduced motion. The CSS gradient and grid stay behind the copy.
  const reduce = useReducedMotion()

  return (
    <section className="relative isolate overflow-x-clip">
      <div aria-hidden="true" className="absolute inset-x-0 top-0 -z-10 h-[min(100svh,920px)] overflow-hidden">
        {reduce ? null : (
          <LightRays
            className="absolute inset-0 h-full w-full"
            raysOrigin="top-center"
            raysColor="#a9bcff"
            raysSpeed={0.6}
            lightSpread={0.9}
            rayLength={2.4}
            fadeDistance={1.2}
            saturation={0.7}
            intensity={1.5}
            opacity={0.9}
            glow={0.8}
            maxDevicePixelRatio={1.5}
          />
        )}
        <div className="home-grid absolute inset-0 opacity-70" />
        <div className="absolute inset-x-0 top-0 h-[85%] bg-[radial-gradient(ellipse_55%_50%_at_50%_0%,rgb(107_140_255/0.24),transparent_72%)]" />
        {/* Dark scrim behind the copy keeps the headline and sub copy readable where the rays cross them. */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_68%_40%_at_50%_44%,rgb(5_5_7/0.8)_42%,rgb(5_5_7/0.45)_72%,transparent_100%)]" />
        {/* Wide band across the headline row, so narrow phones get the same cover as desktop. */}
        <div className="hero-band absolute inset-x-0 top-[24%] h-[42%]" />
        {/* Vignette: the edges stay dark so the rays fade into the page. */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_92%_80%_at_50%_40%,transparent_55%,rgb(5_5_7/0.9)_100%)]" />
      </div>

      <div
        className="relative flex flex-col items-center justify-center px-[max(16px,4vw)] pt-32 pb-28 text-center"
        style={{ minHeight: 'min(100svh, 920px)' }}
      >
        <motion.div {...rise(0)}>
          <span className="inline-flex items-center gap-2 rounded-full border border-line-2 bg-surface/70 px-4 py-1.5 font-mono text-[13px] text-fg-2 backdrop-blur-[12px]">
            <ShinyText
              text="Free AI course for grades 9 to 12"
              color="#b4b8c5"
              shineColor="#ffffff"
              speed={3.2}
              delay={1.5}
              angle={110}
              shineWidth={36}
            />
          </span>
        </motion.div>

        <h1 className="mt-8 flex flex-col items-center text-[clamp(3rem,8vw,7rem)] leading-[0.98] font-semibold tracking-[-0.04em] text-fg">
          <BlurText
            text="AI isn't magic."
            animateBy="words"
            delay={80}
            stepDuration={0.7}
            effect="blur"
            direction="bottom"
            trigger="load"
            className="justify-center"
          />
          <motion.span
            className="mt-1 flex flex-wrap items-baseline justify-center gap-x-[0.22em]"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.22, ease: EASE_OUT }}
          >
            <span>It&apos;s</span>
            <RotatingText
              texts={WORDS}
              highlight
              highlightColor="#a9bcff"
              effect="blur"
              rotationInterval={2400}
              staggerDuration={0.015}
              mainClassName="inline-flex items-center rounded-full px-[0.3em] py-[0.04em] font-semibold"
            />
          </motion.span>
        </h1>

        <motion.p
          className="mt-8 max-w-[44ch] text-[18px] leading-[1.65] text-balance text-fg-2 md:text-[19px]"
          {...rise(0.36)}
        >
          Nine short lessons on how AI works, how to use it well and how to use it fairly. Every one has something to
          try, and you earn XP and pins as you go.
        </motion.p>

        <motion.div className="mt-10 flex flex-wrap items-center justify-center gap-3" {...rise(0.46)}>
          <StartButton />
          <Button variant="ghost" size="lg" href="/learn">
            See all lessons
          </Button>
        </motion.div>

        <div className="pointer-events-none absolute bottom-7 left-1/2 -translate-x-1/2 text-fg-3">
          <ChevronDown aria-hidden="true" className="home-bob size-6" strokeWidth={1.75} />
          <span className="sr-only">Scroll down to try the demo</span>
        </div>
      </div>

      <Container className="relative z-10">
        <DemoWindow />
      </Container>
    </section>
  )
}
