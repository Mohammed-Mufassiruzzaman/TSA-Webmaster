import { Link } from 'react-router'
import { ArrowLeft, ArrowRight } from 'lucide-react'

type Target = { to: string; title: string }

function Card({ target, dir }: { target: Target; dir: 'prev' | 'next' }) {
  const Icon = dir === 'prev' ? ArrowLeft : ArrowRight
  return (
    <Link
      to={target.to}
      className="group flex flex-col gap-3 rounded-[16px] border border-line bg-surface/80 p-6 transition-[transform,border-color] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] hover-fine:-translate-y-0.5 hover-fine:border-line-2 active:scale-[0.98] md:p-7"
    >
      <span className="inline-flex items-center gap-2 font-mono text-[13px] text-fg-3">
        {dir === 'prev' ? <Icon size={15} strokeWidth={1.75} aria-hidden="true" /> : null}
        {dir === 'prev' ? 'Previous' : 'Next'}
        {dir === 'next' ? <Icon size={15} strokeWidth={1.75} aria-hidden="true" /> : null}
      </span>
      <span className="text-[18px] font-semibold tracking-[-0.02em] text-fg">{target.title}</span>
    </Link>
  )
}

// Previous and next cards under the lesson. The last step's next card goes to progress.
export default function Pager({ prev, next }: { prev?: Target; next: Target }) {
  return (
    <nav aria-label="Previous and next" className="mt-20 grid gap-4 border-t border-line pt-12 sm:grid-cols-2">
      {prev ? <Card target={prev} dir="prev" /> : <span aria-hidden="true" />}
      <Card target={next} dir="next" />
    </nav>
  )
}
