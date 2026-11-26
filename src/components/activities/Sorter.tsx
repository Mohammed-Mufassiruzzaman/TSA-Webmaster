import ActivityPanel from '@/components/ui/ActivityPanel'
import type { BadgeId } from '@/lib/course'
import type { Sorted } from '@/content/types'

export interface SorterProps {
  lessonKey: string
  title: string
  hint: string
  data: Sorted
  badge?: BadgeId
  badgeMaxMiss?: number
}

// Stub. Replaced by the real activity in wave 2.
export function Sorter(props: SorterProps) {
  return (
    <ActivityPanel id={`activity-sorter-${props.lessonKey}`} title={props.title} hint={props.hint} data-activity="sorter">
      <p className="text-[15px] text-fg-3">Activity loading</p>
    </ActivityPanel>
  )
}
