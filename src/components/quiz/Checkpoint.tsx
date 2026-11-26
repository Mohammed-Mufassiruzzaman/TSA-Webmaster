import ActivityPanel from '@/components/ui/ActivityPanel'
import type { Q } from '@/content/types'

export interface CheckpointProps {
  moduleId: string
  questions: Q[]
}

// Stub. Replaced by the real checkpoint in wave 2.
export function Checkpoint(props: CheckpointProps) {
  return (
    <ActivityPanel id={`quiz-checkpoint-${props.moduleId}`} title="Checkpoint" hint={`${props.questions.length} questions`} data-quiz="checkpoint">
      <p className="text-[15px] text-fg-3">Activity loading</p>
    </ActivityPanel>
  )
}
