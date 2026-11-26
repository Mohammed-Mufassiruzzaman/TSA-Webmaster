import { STEPS } from '@/lib/course'
import { isDone, overall, type ProgressState } from '@/lib/store'
import { useProgress } from '@/lib/useProgress'
import Section from '@/components/ui/Section'
import PageHeader from '@/components/pages/PageHeader'
import LevelCard from '@/components/pages/LevelCard'
import ModuleRadar from '@/components/pages/ModuleRadar'
import XpChart from '@/components/pages/XpChart'
import PinWall from '@/components/pages/PinWall'
import RecentLog from '@/components/pages/RecentLog'
import ProgressActions from '@/components/pages/ProgressActions'
import { useDocumentTitle } from '@/components/pages/useDocumentTitle'
import { OnboardingChecklist, type ChecklistStep } from '@/components/watermelon/onboarding-checklist'

// Four steps starting at the next unfinished one, wrapping around. Finished ones are checked.
function upNext(state: ProgressState): ChecklistStep[] {
  const first = STEPS.findIndex((s) => !isDone(s.key, state))
  const start = first < 0 ? 0 : first
  return Array.from({ length: 4 }, (_, i) => STEPS[(start + i) % STEPS.length]).map((s) => ({
    id: s.key,
    title: s.title,
    href: s.url,
    isCompleted: isDone(s.key, state),
  }))
}

export default function Progress() {
  useDocumentTitle('Progress · Unboxed')
  const state = useProgress()
  const all = overall(state)

  return (
    <>
      <PageHeader
        eyebrow="Your dashboard"
        title="Progress"
        lede={
          <>
            <span className="font-mono text-fg tabular-nums">
              {all.done} of {all.total} steps done.
            </span>{' '}
            Everything here is saved in this browser only, so it stays private and needs no account.
          </>
        }
      />
      <Section className="pt-12 md:pt-16">
        <div className="grid gap-5 lg:grid-cols-12">
          <LevelCard xp={state.xp} />
          <ModuleRadar state={state} />
          <XpChart state={state} />
          <OnboardingChecklist
            title="Next up"
            steps={upNext(state)}
            className="lg:col-span-5"
          />
          <div className="lg:col-span-12">
            <PinWall state={state} />
          </div>
          <RecentLog state={state} />
          <ProgressActions state={state} />
        </div>
      </Section>
    </>
  )
}
