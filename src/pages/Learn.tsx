import { Link } from 'react-router'
import { MODULES } from '@/lib/course'
import { useProgress } from '@/lib/useProgress'
import Container from '@/components/ui/Container'
import PageHeader from '@/components/pages/PageHeader'
import ModuleSection from '@/components/pages/ModuleSection'
import { useDocumentTitle } from '@/components/pages/useDocumentTitle'

export default function Learn() {
  useDocumentTitle('All lessons · Unboxed')
  const state = useProgress()

  return (
    <>
      <PageHeader
        title="All lessons"
        lede="Nine lessons and three checkpoints, about two hours in total. Nothing is locked, so take them in any order."
      />
      <div>
        {MODULES.map((module) => (
          <ModuleSection key={module.id} module={module} state={state} />
        ))}
      </div>
      <Container className="py-14 md:py-20">
        <p className="max-w-[40rem] text-[18px] text-fg-2">
          Finished everything? Your{' '}
          <Link to="/progress" className="text-fg underline decoration-line-2 underline-offset-4 hover-fine:text-accent-2">
            progress page
          </Link>{' '}
          has a certificate waiting.
        </p>
      </Container>
    </>
  )
}
