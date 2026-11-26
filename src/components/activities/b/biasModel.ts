// Bias lab curve: a teaching model, not measured data.
// Port of legacy/site/assets/js/activities/bias-lab.js.
export const GOAL = 90

// Accuracy rises quickly with the first recordings, then levels off.
export function understood(recordings: number): number {
  return 50 + 48 * (1 - Math.exp(-recordings / 350))
}
