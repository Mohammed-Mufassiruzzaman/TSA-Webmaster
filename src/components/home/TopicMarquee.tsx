import { Marquee } from '@/components/watermelon/marquee'

const TOPICS = [
  'Tokens',
  'Training data',
  'Prompts',
  'Hallucinations',
  'Bias',
  'Deepfakes',
  'Neural networks',
  'Citations',
  'Privacy',
  'Temperature',
  'Fact checks',
  'Labels',
  'Overfitting',
  'Context window',
]

function Row({ items }: { items: string[] }) {
  return (
    <>
      {items.map((topic) => (
        <span key={topic} className="flex shrink-0 items-center gap-5 pr-9 whitespace-nowrap">
          <span className="font-mono text-[13px] tracking-[0.06em] text-fg-2 uppercase">{topic}</span>
          <span aria-hidden="true" className="size-1.5 rotate-45 bg-accent" />
        </span>
      ))}
    </>
  )
}

// Two rows of topic labels moving in opposite directions. Decorative, so hidden from screen readers.
export default function TopicMarquee() {
  return (
    <div aria-hidden="true" className="home-mask-x relative mt-16 overflow-hidden border-y border-line py-5 md:mt-24">
      <Marquee className="home-marquee [--gap:0px] [--duration:60s]" repeat={3} pauseOnHover>
        <Row items={TOPICS} />
      </Marquee>
      <Marquee className="home-marquee mt-4 [--gap:0px] [--duration:70s]" repeat={3} pauseOnHover reverse>
        <Row items={[...TOPICS].reverse()} />
      </Marquee>
    </div>
  )
}
