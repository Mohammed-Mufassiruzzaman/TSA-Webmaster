import { Link } from 'react-router'
import { LockKeyhole, Printer } from 'lucide-react'
import { nextStep, overall, setName } from '@/lib/store'
import { useProgress } from '@/lib/useProgress'
import Button from '@/components/ui/Button'
import Panel from '@/components/ui/Panel'
import Section from '@/components/ui/Section'
import PageHeader from '@/components/pages/PageHeader'
import CertificateCard from '@/components/pages/CertificateCard'
import { useDocumentTitle } from '@/components/pages/useDocumentTitle'

export default function Certificate() {
  useDocumentTitle('Certificate · Unboxed')
  const state = useProgress()
  const all = overall(state)

  if (!all.complete) {
    const next = nextStep(state)
    return (
      <>
        <PageHeader
          eyebrow="Certificate"
          title="Certificate"
          lede="A printable certificate for finishing the whole course. It is written from your progress in this browser."
        />
        <Section className="pt-12 md:pt-16">
          <Panel raised className="mx-auto flex max-w-2xl flex-col items-start gap-6 p-8 md:p-10">
            <span className="flex size-12 items-center justify-center rounded-full border border-line-2 text-accent-2">
              <LockKeyhole aria-hidden="true" strokeWidth={1.75} className="size-5" />
            </span>
            <div>
              <h2 className="text-[24px] font-semibold tracking-[-0.02em] text-fg">Locked for now</h2>
              <p className="mt-3 text-[17px] leading-[1.65] text-fg-2">
                Finish all nine lessons and three checkpoints to unlock it. {all.done} of {all.total} steps done so far.
              </p>
            </div>
            <Button href={next ? next.url : '/learn'} variant="primary" size="lg">
              {next ? 'Continue learning' : 'See all lessons'}
            </Button>
          </Panel>
        </Section>
      </>
    )
  }

  return (
    <>
      <PageHeader
        eyebrow="Certificate"
        title="Certificate"
        lede="Type your name, then print the certificate or save it as a PDF. Your name is saved in this browser only."
      />
      <Section className="pt-12 md:pt-16">
        <div className="no-print mx-auto mb-10 flex max-w-[920px] flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div className="w-full md:max-w-sm">
            <label htmlFor="cert-name" className="block text-[15px] font-medium text-fg">
              Your name
            </label>
            <input
              id="cert-name"
              data-cert-name
              type="text"
              autoComplete="name"
              maxLength={60}
              value={state.name}
              placeholder="Type your name"
              onChange={(e) => setName(e.target.value)}
              className="mt-2 h-12 w-full rounded-[12px] border border-line-2 bg-surface-2 px-4 text-[17px] text-fg placeholder:text-fg-3 transition-colors duration-200 focus-visible:border-accent"
            />
          </div>
          <Button variant="accent" size="lg" onClick={() => window.print()} icon={<Printer aria-hidden="true" strokeWidth={1.75} className="size-4" />}>
            Print or save as PDF
          </Button>
        </div>

        <CertificateCard state={state} />

        <p className="no-print mt-10 text-center text-[15px] text-fg-2">
          Want to check your steps first? <Link to="/progress" className="text-fg underline decoration-line-2 underline-offset-4 hover-fine:text-accent-2">Open your progress</Link>.
        </p>
      </Section>
    </>
  )
}
