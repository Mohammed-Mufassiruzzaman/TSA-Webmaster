import type { ReactNode } from 'react'
import { Link } from 'react-router'

// A glossary term. Links to its entry on /glossary.
export default function Term({ id, children }: { id: string; children: ReactNode }) {
  return (
    <Link
      to={`/glossary#${id}`}
      className="underline decoration-fg-3 decoration-dotted underline-offset-4 transition-colors duration-200 hover-fine:text-accent-2"
    >
      {children}
    </Link>
  )
}
