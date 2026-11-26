import ActivityPanel from '@/components/ui/ActivityPanel'
import type { Q } from '@/content/types'

export interface QuickCheckProps {
  lessonKey: string
  questions: Q[]
}

// Stub. Replaced by the real quiz in wave 2.
export function QuickCheck(props: QuickCheckProps) {
  return (
    <ActivityPanel id={`quiz-lesson-${props.lessonKey}`} title="Quick check" hint={`${props.questions.length} questions`} data-quiz="lesson">
      <p className="text-[15px] text-fg-3">Activity loading</p>
    </ActivityPanel>
  )
}
