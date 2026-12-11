import { Link } from 'react-router'
import { ArrowLeft, ArrowRight } from 'lucide-react'

type Target = { to: string; title: string }

function Card({ target, dir }: { target: Target; dir: 'prev' | 'next' }) {
  const Icon = dir === 'prev' ? ArrowLeft : ArrowRight
  return (
    <Link
      to={target.to}
      className="group flex flex-col gap-4 rounded-[4px] border border-line-2 bg-surface p-6 transition-[transform,border-color,background-color] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] hover-fine:-translate-y-0.5 hover-fine:border-ink hover-fine:bg-paper-2 active:scale-[0.98] md:p-7"
    >
      <span className="inline-flex items-center gap-2 font-mono text-[14px] text-fg-3">
        {dir === 'prev' ? <Icon size={16} strokeWidth={1.75} aria-hidden="true" /> : null}
        {dir === 'prev' ? 'Previous' : 'Next'}
        {dir === 'next' ? <Icon size={16} strokeWidth={1.75} aria-hidden="true" /> : null}
      </span>
      <span className="text-[22px] leading-tight font-medium tracking-[-0.02em] text-fg">{target.title}</span>
    </Link>
  )
}

// Previous and next cards under the lesson. The last step's next card goes to progress.
export default function Pager({ prev, next }: { prev?: Target; next: Target }) {
  return (
    <nav aria-label="Previous and next" className="mt-20 grid gap-4 border-t border-ink pt-12 sm:grid-cols-2">
      {prev ? <Card target={prev} dir="prev" /> : <span aria-hidden="true" />}
      <Card target={next} dir="next" />
    </nav>
  )
}
