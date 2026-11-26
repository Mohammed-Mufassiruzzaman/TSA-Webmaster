import type { ChangeEvent } from 'react'
import { Search, X } from 'lucide-react'
import { cn } from '@/lib/utils'

// Search field adapted from the Kokonut action search bar: icon, live filter and a clear button.
// It filters the list in place, so it is a plain input rather than a command palette.
export default function GlossarySearch({
  value,
  onChange,
  className,
}: {
  value: string
  onChange: (next: string) => void
  className?: string
}) {
  return (
    <div className={cn('relative w-full max-w-xl', className)}>
      <label htmlFor="glossary-search" className="mb-2 block text-[15px] font-medium text-fg">
        Search the glossary
      </label>
      <div className="relative">
        <Search
          aria-hidden="true"
          strokeWidth={1.75}
          className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-fg-3"
        />
        <input
          id="glossary-search"
          data-glossary-search
          type="search"
          autoComplete="off"
          spellCheck={false}
          value={value}
          placeholder="Try “prompt” or “bias”"
          onChange={(e: ChangeEvent<HTMLInputElement>) => onChange(e.target.value)}
          className="h-12 w-full rounded-[12px] border border-line-2 bg-surface-2 pr-12 pl-11 text-[17px] text-fg placeholder:text-fg-3 transition-[border-color] duration-200 focus-visible:border-accent [&::-webkit-search-cancel-button]:hidden"
        />
        {value ? (
          <button
            type="button"
            onClick={() => onChange('')}
            aria-label="Clear the search"
            className="absolute top-1/2 right-2 flex size-8 -translate-y-1/2 items-center justify-center rounded-full text-fg-2 transition-[transform,background-color] duration-150 ease-out hover-fine:bg-white/5 active:scale-[0.96]"
          >
            <X aria-hidden="true" strokeWidth={1.75} className="size-4" />
          </button>
        ) : null}
      </div>
    </div>
  )
}
