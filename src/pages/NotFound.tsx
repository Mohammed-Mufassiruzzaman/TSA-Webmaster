import { useEffect, useState } from 'react'
import { useReducedMotion } from 'motion/react'
import FuzzyText from '@/components/reactbits/FuzzyText'
import Button from '@/components/ui/Button'
import Section from '@/components/ui/Section'
import { useDocumentTitle } from '@/components/pages/useDocumentTitle'

// The fuzzy "404" is sized to the screen width, so it fits a 320px phone.
function useFontSize(): number {
  const [size, setSize] = useState(() => (typeof window !== 'undefined' && window.innerWidth < 640 ? 120 : 220))
  useEffect(() => {
    const onResize = () => setSize(window.innerWidth < 640 ? 120 : 220)
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])
  return size
}

export default function NotFound() {
  useDocumentTitle('Page not found · Unboxed')
  const reduce = useReducedMotion()
  const size = useFontSize()

  return (
    <Section className="flex min-h-[calc(100dvh-4rem)] items-center py-24 md:py-32">
      <div className="mx-auto flex max-w-2xl flex-col items-center text-center">
        <div aria-hidden={reduce ? undefined : true} className="flex max-w-full justify-center overflow-x-clip">
          {reduce ? (
            <p className="text-[clamp(6rem,22vw,14rem)] leading-none font-semibold tracking-[-0.06em] text-fg">404</p>
          ) : (
            <FuzzyText fontSize={size} fontWeight={600} color="#f5f6f8" baseIntensity={0.14} hoverIntensity={0.5} fps={60}>
              404
            </FuzzyText>
          )}
        </div>
        <h1 className="mt-10 text-[clamp(2.25rem,4.5vw,4rem)] leading-[1.02] font-semibold tracking-[-0.035em] text-fg">
          Nothing in this box
        </h1>
        <p className="mt-5 max-w-[40ch] text-[17px] leading-[1.65] text-fg-2">
          That page does not exist, or it has moved. The lessons are all still where you left them.
        </p>
        <div className="mt-9">
          <Button href="/learn" variant="primary" size="lg">
            See all lessons
          </Button>
        </div>
      </div>
    </Section>
  )
}
