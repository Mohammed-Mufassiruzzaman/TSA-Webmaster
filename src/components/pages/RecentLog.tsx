import type { ProgressState } from '@/lib/store'
import { relativeDay } from './shared'

// The last nine things that happened, newest first.
export default function RecentLog({ state }: { state: ProgressState }) {
  const items = state.log.slice(0, 9)
  return (
    <section aria-labelledby="log-title" className="rounded-[16px] border border-line bg-surface/80 p-6 md:p-8 lg:col-span-7">
      <h2 id="log-title" className="text-[20px] font-semibold tracking-[-0.02em] text-fg">
        Recent activity
      </h2>
      {items.length === 0 ? (
        <p className="mt-5 text-[15px] text-fg-2">Nothing yet. Finish an activity to start your log.</p>
      ) : (
        <ol className="mt-5 divide-y divide-line">
          {items.map((entry) => (
            <li key={`${entry.t}-${entry.text}`} className="flex items-center justify-between gap-4 py-3">
              <span className="min-w-0">
                <span className="block truncate text-[15px] text-fg">{entry.text}</span>
                <span className="block font-mono text-[12px] text-fg-3">{relativeDay(entry.t)}</span>
              </span>
              <span
                className={
                  entry.xp > 0
                    ? 'shrink-0 font-mono text-[14px] text-accent-2 tabular-nums'
                    : 'shrink-0 font-mono text-[12px] tracking-[0.04em] text-fg-3 uppercase'
                }
              >
                {entry.xp > 0 ? `+${entry.xp} XP` : 'Pin'}
              </span>
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}
