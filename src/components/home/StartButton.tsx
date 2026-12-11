import Button from '@/components/ui/Button'
import { nextStep, overall } from '@/lib/store'
import { useProgress } from '@/lib/useProgress'
import { cn } from '@/lib/utils'

// The main call to action on the home page. It always goes to the next unfinished step,
// and the label says what that means for this learner.
export default function StartButton({ className }: { className?: string }) {
  const state = useProgress()

  const complete = overall(state).complete
  const step = nextStep(state)
  const target = complete ? '/progress' : (step?.url ?? '/learn')
  const label = complete ? 'See your progress' : state.xp > 0 ? 'Continue learning' : 'Start lesson one'

  return (
    <Button href={target} size="lg" className={cn(className)}>
      {label}
    </Button>
  )
}
