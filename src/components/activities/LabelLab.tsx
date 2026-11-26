import ActivityPanel from '@/components/ui/ActivityPanel'

export interface LabelLabProps {
  lessonKey: string
  title: string
  hint: string
}

// Stub. Replaced by the real activity in wave 2.
export function LabelLab(props: LabelLabProps) {
  return (
    <ActivityPanel id={`activity-label-lab-${props.lessonKey}`} title={props.title} hint={props.hint} data-activity="label-lab">
      <p className="text-[15px] text-fg-3">Activity loading</p>
    </ActivityPanel>
  )
}
