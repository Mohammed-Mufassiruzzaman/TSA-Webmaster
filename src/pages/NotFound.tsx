import Button from '@/components/ui/Button'
import Section from '@/components/ui/Section'
import { useDocumentTitle } from '@/components/pages/useDocumentTitle'

// An open, empty box: the kraft carton with both flaps up and nothing inside.
function EmptyBox() {
  return (
    <svg
      viewBox="0 0 240 180"
      aria-hidden="true"
      focusable="false"
      className="h-auto w-[min(260px,70vw)] text-ink"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinejoin="round"
    >
      {/* Back wall of the opening, seen from above. */}
      <path d="M40 92 L62 58 L178 58 L200 92 Z" className="fill-paper-2" />
      {/* Left and right flaps, standing open. */}
      <path d="M40 92 L18 52 L66 40 L62 58 Z" className="fill-kraft" />
      <path d="M200 92 L222 52 L174 40 L178 58 Z" className="fill-kraft" />
      {/* Front face of the carton. */}
      <path d="M40 92 L200 92 L200 160 L40 160 Z" className="fill-kraft" />
      {/* Shipping label, blank. */}
      <rect x="92" y="122" width="56" height="26" rx="2" className="fill-white" strokeWidth={1.5} />
      <path d="M100 131 H140 M100 139 H128" strokeWidth={1.5} />
    </svg>
  )
}

export default function NotFound() {
  useDocumentTitle('Page not found · Unboxed')

  return (
    <Section className="flex min-h-[calc(100dvh-4rem)] items-center py-24 md:py-32">
      <div className="mx-auto flex max-w-2xl flex-col items-center text-center">
        <EmptyBox />
        <h1 className="mt-12 text-[clamp(2.25rem,4.5vw,4rem)] leading-[1.02] font-semibold tracking-[-0.035em] text-fg">
          Nothing in this box
        </h1>
        <p className="mt-5 max-w-[40ch] text-[17px] leading-[1.65] text-fg-2">
          That page does not exist, or it has moved. Your lessons are still where you left them.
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
