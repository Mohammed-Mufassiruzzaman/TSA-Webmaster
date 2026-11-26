import { toast } from 'sonner'
import HoldButton from '@/components/kokonutui/hold-button'
import Button from '@/components/ui/Button'
import { STEPS } from '@/lib/course'
import { nextStep, overall, reset, type ProgressState } from '@/lib/store'

// Continue, certificate, and the hold-to-reset control.
export default function ProgressActions({ state }: { state: ProgressState }) {
  const next = nextStep(state)
  const all = overall(state)

  return (
    <section aria-labelledby="actions-title" className="rounded-[16px] border border-line bg-surface/80 p-6 md:p-8 lg:col-span-5">
      <h2 id="actions-title" className="text-[20px] font-semibold tracking-[-0.02em] text-fg">
        Next steps
      </h2>
      <div className="mt-5 flex flex-col gap-3">
        <Button href={next ? next.url : '/learn'} variant="primary" size="lg" className="w-full">
          {next ? 'Continue learning' : 'Review the lessons'}
        </Button>
        {all.complete ? (
          <Button href="/certificate" variant="accent" size="lg" className="w-full">
            Get your certificate
          </Button>
        ) : (
          <p className="rounded-[12px] border border-line px-4 py-3 text-[15px] text-fg-2">
            Finish all {STEPS.length} steps to open your certificate.
          </p>
        )}
      </div>

      <div className="mt-8 border-t border-line pt-6">
        <p className="text-[15px] text-fg-2">
          Clears your XP, pins and history on this device. Hold the button to reset.
        </p>
        <HoldButton
          holdDuration={1500}
          holdingLabel="Keep holding"
          completeLabel="Progress cleared"
          className="mt-4 w-full"
          onHoldComplete={() => {
            reset()
            toast('Progress cleared')
          }}
        >
          Hold to reset progress
        </HoldButton>
      </div>
    </section>
  )
}
