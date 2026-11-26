import { Fragment } from 'react'
import type { Reference } from '@/content/references'
import ExtLink from './ExtLink'

// Numbered reference list. Each entry has an id so other pages can link to it.
export default function ReferenceList({ items, start = 1 }: { items: readonly Reference[]; start?: number }) {
  return (
    <ol className="mt-8 grid gap-6">
      {items.map((ref, index) => (
        <li
          key={ref.id}
          id={ref.id}
          className="scroll-mt-28 grid grid-cols-[2.5rem_1fr] gap-x-3 border-b border-line pb-6 text-[16px] leading-[1.6] text-fg-2 last:border-b-0"
        >
          <span aria-hidden="true" className="pt-0.5 font-mono text-[13px] text-fg-3 tabular-nums">
            {String(index + start).padStart(2, '0')}
          </span>
          <div className="min-w-0">
            <p>
              {ref.cite.map((part, i) =>
                typeof part === 'string' ? (
                  <Fragment key={i}>{part}</Fragment>
                ) : (
                  <em key={i} className="text-fg">
                    {part.em}
                  </em>
                ),
              )}{' '}
              <ExtLink link={ref.link}>{ref.link}</ExtLink>
            </p>
            <p className="mt-2 font-mono text-[13px] text-fg-3">Used in: {ref.usedIn.join('; ')}</p>
          </div>
        </li>
      ))}
    </ol>
  )
}
