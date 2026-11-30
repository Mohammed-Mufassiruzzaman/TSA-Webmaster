import { useReducedMotion } from 'motion/react'
import Threads from '@/components/reactbits/Threads'
import Section from '@/components/ui/Section'
import GsapReveal from '@/components/ui/GsapReveal'
import StartButton from './StartButton'

// The last call to action. Threads run behind the copy at low amplitude, and are skipped under reduced motion.
export default function Closing() {
  const reduce = useReducedMotion()

  return (
    <Section band className="relative overflow-hidden border-t border-line py-24 md:py-32">
      <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
        {reduce ? null : (
          <Threads
            className="absolute inset-0 h-full w-full"
            color="#a9bcff"
            accentColor="#6b8cff"
            amplitude={0.5}
            distance={0.2}
            lineCount={28}
            thickness={1.4}
            softness={0.6}
            speed={0.18}
            opacity={0.55}
            enableMouseInteraction={false}
          />
        )}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_55%_60%_at_50%_50%,rgb(10_11_15/0.8),transparent_75%)]" />
      </div>

      <div className="relative mx-auto flex max-w-[52rem] flex-col items-center text-center">
        <GsapReveal className="flex flex-col items-center">
          <h2 className="text-[clamp(2.5rem,6vw,5.5rem)] leading-[0.98] font-semibold tracking-[-0.045em] text-fg text-balance">
            Lesson one takes eight minutes
          </h2>
          <p className="mt-6 text-[18px] leading-[1.65] text-fg-2 md:text-[19px]">
            It ends with a sorting game and your first pin.
          </p>
        </GsapReveal>
        <div className="mt-10">
          <StartButton />
        </div>
      </div>
    </Section>
  )
}
