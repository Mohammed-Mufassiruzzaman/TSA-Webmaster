import ActivityPanel from '@/components/ui/ActivityPanel'
import type { ClaimData } from '@/content/types'

export interface ClaimCheckProps {
  lessonKey: string
  title: string
  hint: string
  data: ClaimData
}

// Stub. Replaced by the real activity in wave 2.
export function ClaimCheck(props: ClaimCheckProps) {
  return (
    <ActivityPanel id={`activity-claim-check-${props.lessonKey}`} title={props.title} hint={props.hint} data-activity="claim-check">
      <p className="text-[15px] text-fg-3">Activity loading</p>
    </ActivityPanel>
  )
}
