import type { ComponentPropsWithoutRef } from 'react'
import { cn } from '@/lib/utils'

export default function Container({ className, ...props }: ComponentPropsWithoutRef<'div'>) {
  return (
    <div
      className={cn('mx-auto w-full max-w-[1200px] px-[max(16px,4vw)]', className)}
      {...props}
    />
  )
}
