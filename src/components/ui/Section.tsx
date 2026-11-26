import type { ComponentPropsWithoutRef } from 'react'
import Container from './Container'
import { cn } from '@/lib/utils'

// Vertical rhythm: 64px on phones, 96px on tablets, 160px on desktop.
// Wraps children in a Container. Set `band` for the alternate background.
export default function Section({
  id,
  band = false,
  container = true,
  className,
  children,
  ...props
}: ComponentPropsWithoutRef<'section'> & { band?: boolean; container?: boolean }) {
  return (
    <section
      id={id}
      className={cn('py-16 md:py-24 lg:py-40', band && 'bg-bg-2', className)}
      {...props}
    >
      {container ? <Container>{children}</Container> : children}
    </section>
  )
}
