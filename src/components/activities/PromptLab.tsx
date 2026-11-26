import ActivityPanel from '@/components/ui/ActivityPanel'
import type { PromptLabData } from '@/content/types'

export interface PromptLabProps {
  lessonKey: string
  title: string
  hint: string
  data: PromptLabData
}

// Stub. Replaced by the real activity in wave 2.
export function PromptLab(props: PromptLabProps) {
  return (
    <ActivityPanel id={`activity-prompt-lab-${props.lessonKey}`} title={props.title} hint={props.hint} data-activity="prompt-lab">
      <p className="text-[15px] text-fg-3">Activity loading</p>
    </ActivityPanel>
  )
}
