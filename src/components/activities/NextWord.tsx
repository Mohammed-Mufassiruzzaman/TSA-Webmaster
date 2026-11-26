import ActivityPanel from '@/components/ui/ActivityPanel'

export interface NextWordProps {
  lessonKey: string
  title: string
  hint: string
  mode?: 'lesson' | 'teaser'
}

// Stub. Replaced by the real activity in wave 2. teaser mode uses lessonKey "home".
export function NextWord(props: NextWordProps) {
  return (
    <ActivityPanel
      id={`activity-next-word-${props.lessonKey}`}
      title={props.title}
      hint={props.hint}
      data-activity="next-word"
      data-mode={props.mode ?? 'lesson'}
    >
      <p className="text-[15px] text-fg-3">Activity loading</p>
    </ActivityPanel>
  )
}
