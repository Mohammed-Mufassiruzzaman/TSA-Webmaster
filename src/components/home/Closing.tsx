import Container from '@/components/ui/Container'
import GsapReveal from '@/components/ui/GsapReveal'
import StartButton from './StartButton'

// The closing call to action, set as an ink panel on the paper page.
export default function Closing() {
  return (
    <Container className="pb-24 md:pb-32">
      <div className="rounded-[4px] bg-ink px-6 py-16 text-white md:px-16 md:py-24">
        <GsapReveal className="flex max-w-[52rem] flex-col items-start">
          <h2 className="text-[clamp(2.75rem,6vw,5.5rem)] leading-[0.95] font-medium tracking-[-0.045em] text-balance">
            Lesson one takes eight minutes.
          </h2>
          <p className="mt-6 text-[18px] leading-[1.55] tracking-[-0.01em] text-white/85 md:text-[19px]">
            It ends with a sorting game and your first pin.
          </p>
        </GsapReveal>
        <div className="mt-10">
          <StartButton className="bg-lemon text-ink hover-fine:bg-lemon-deep" />
        </div>
      </div>
    </Container>
  )
}
