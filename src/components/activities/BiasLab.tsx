import ActivityPanel from '@/components/ui/ActivityPanel'

export interface BiasLabProps {
  lessonKey: string
  title: string
  hint: string
}

// Stub. Replaced by the real activity in wave 2.
export function BiasLab(props: BiasLabProps) {
  return (
    <ActivityPanel id={`activity-bias-lab-${props.lessonKey}`} title={props.title} hint={props.hint} data-activity="bias-lab">
      <p className="text-[15px] text-fg-3">Activity loading</p>
    </ActivityPanel>
  )
}
