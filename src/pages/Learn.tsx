import { Link } from 'react-router'
import { MODULES } from '@/lib/course'
import { useProgress } from '@/lib/useProgress'
import Section from '@/components/ui/Section'
import PageHeader from '@/components/pages/PageHeader'
import ModuleSection from '@/components/pages/ModuleSection'
import { useDocumentTitle } from '@/components/pages/useDocumentTitle'

export default function Learn() {
  useDocumentTitle('All lessons · Unboxed')
  const state = useProgress()

  return (
    <>
      <PageHeader
        eyebrow="Course map"
        title="All lessons"
        lede="Nine lessons and three checkpoints, about two hours in total. Each lesson has reading, one hands-on activity and a three-question check. Nothing is locked, so you can take them in any order."
      />
      <Section className="pt-12 md:pt-16">
        <div className="grid gap-6">
          {MODULES.map((module) => (
            <ModuleSection key={module.id} module={module} state={state} />
          ))}
        </div>
        <p className="mt-12 text-[17px] text-fg-2">
          Finished everything? Your{' '}
          <Link to="/progress" className="text-fg underline decoration-line-2 underline-offset-4 hover-fine:text-accent-2">
            progress page
          </Link>{' '}
          has a certificate waiting.
        </p>
      </Section>
    </>
  )
}
