import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router'
import { AnimatePresence, motion, useAnimate, useReducedMotion } from 'motion/react'
import { Menu, X } from 'lucide-react'
import { levelFor } from '@/lib/store'
import { useProgress, useStoreEvent } from '@/lib/useProgress'
import { cn } from '@/lib/utils'

const NAV = [
  { to: '/learn', label: 'Lessons' },
  { to: '/progress', label: 'Progress' },
  { to: '/glossary', label: 'Glossary' },
  { to: '/sources', label: 'Sources' },
] as const

const EASE_OUT = [0.23, 1, 0.32, 1] as const

function Logo() {
  return (
    <svg viewBox="0 0 32 32" width="26" height="26" aria-hidden="true" focusable="false">
      <rect x="7" y="15" width="18" height="11.5" rx="1.2" fill="#ffffff" />
      <rect
        x="5.5"
        y="7.6"
        width="21"
        height="4.2"
        rx="1"
        fill="currentColor"
        className="text-accent"
        transform="rotate(-14 16 9.7)"
      />
    </svg>
  )
}

export default function Header() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const { pathname } = useLocation()
  const reduce = useReducedMotion()
  const progress = useProgress()
  const level = levelFor(progress.xp)
  const [chipScope, animateChip] = useAnimate<HTMLAnchorElement>()

  // Bottom border appears after the page scrolls 8px.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Close the mobile sheet when the route changes.
  useEffect(() => setOpen(false), [pathname])

  // Escape closes the mobile sheet.
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  // A quick bump on the XP chip whenever XP is earned.
  useStoreEvent('xp', () => {
    if (reduce || !chipScope.current) return
    animateChip(chipScope.current, { scale: [1, 1.06, 1] }, { duration: 0.2, ease: EASE_OUT })
  })

  return (
    <header
      className={cn(
        'sticky top-0 z-50 h-16 border-b bg-bg/70 backdrop-blur-xl transition-colors duration-200',
        scrolled ? 'border-line' : 'border-transparent',
      )}
    >
      <div className="mx-auto flex h-full w-full max-w-[1200px] items-center gap-2.5 px-[max(16px,4vw)] sm:gap-4">
        <Link
          to="/"
          className="relative flex items-center gap-2 text-[16px] font-semibold tracking-[-0.03em] text-fg after:absolute after:inset-x-0 after:-inset-y-2.5 after:content-['']"
        >
          <Logo />
          <span>Unboxed</span>
        </Link>

        <nav aria-label="Main" className="ml-auto hidden items-center gap-1 md:flex">
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                cn(
                  'relative rounded-full px-3.5 py-1.5 text-sm transition-colors duration-200 ease-out',
                  isActive ? 'text-fg' : 'text-fg-2 hover-fine:text-fg',
                )
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <motion.span
                      layoutId="nav-pill"
                      className="absolute inset-0 rounded-full border border-line-2 bg-surface-2"
                      transition={{ type: 'spring', bounce: 0.15, duration: 0.4 }}
                    />
                  )}
                  <span className="relative">{item.label}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <Link
          ref={chipScope}
          to="/progress"
          data-xp-chip
          className="relative ml-auto flex items-center gap-3 rounded-full border border-line bg-surface/80 py-1.5 pr-3 pl-3 text-[12px] text-fg transition-colors duration-200 hover-fine:border-line-2 sm:text-[13px] md:ml-0 after:absolute after:inset-x-0 after:-inset-y-1.5 after:content-['']"
        >
          <span className="font-mono tabular-nums whitespace-nowrap">
            Level {level.level} · {progress.xp} XP
          </span>
          <span aria-hidden="true" className="hidden h-1 w-12 overflow-hidden rounded-full bg-line-2 sm:block">
            <span
              className="block h-full origin-left bg-accent transition-transform duration-300 ease-out"
              style={{ transform: `scaleX(${level.progress})` }}
            />
          </span>
        </Link>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="mobile-menu"
          className="relative flex h-9 shrink-0 items-center gap-1.5 rounded-full border border-line-2 px-2.5 text-[13px] text-fg transition-transform duration-150 ease-out active:scale-[0.97] md:hidden after:absolute after:inset-x-0 after:-inset-y-1 after:content-['']"
        >
          {open ? <X size={16} strokeWidth={1.75} aria-hidden="true" /> : <Menu size={16} strokeWidth={1.75} aria-hidden="true" />}
          {open ? 'Close' : 'Menu'}
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0, y: reduce ? 0 : 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: reduce ? 0 : 8 }}
            transition={{ duration: 0.2, ease: EASE_OUT }}
            className="fixed inset-x-0 top-16 bottom-0 z-40 overflow-y-auto border-t border-line bg-bg p-4 md:hidden"
          >
            <nav aria-label="Mobile" className="flex flex-col gap-1">
              {NAV.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setOpen(false)}
                  className={({ isActive }) =>
                    cn(
                      'rounded-[12px] px-4 py-3.5 text-lg tracking-[-0.02em] transition-colors duration-200',
                      isActive ? 'bg-surface-2 text-fg' : 'text-fg-2 hover-fine:bg-surface',
                    )
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
