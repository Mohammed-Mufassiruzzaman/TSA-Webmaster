// shadcn-style Button built with cva. Kept for the pulled Kokonut and React Bits
// components, which expect `buttonVariants`. Named shadcn-button.tsx so it does not
// collide with Button.tsx on case-insensitive file systems.
import type { ComponentPropsWithoutRef } from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

export const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 rounded-[12px] text-sm font-medium whitespace-nowrap transition-[transform,background-color,color] duration-150 ease-out active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50 outline-none focus-visible:ring-2 focus-visible:ring-accent',
  {
    variants: {
      variant: {
        default: 'bg-white text-accent-ink hover-fine:bg-accent-2',
        accent: 'bg-accent text-accent-ink hover-fine:bg-accent-2',
        outline: 'border border-line-2 bg-transparent text-fg hover-fine:bg-white/5',
        ghost: 'bg-transparent text-fg hover-fine:bg-white/5',
      },
      size: {
        default: 'h-10 px-4',
        sm: 'h-9 px-3',
        lg: 'h-11 px-6',
        icon: 'size-10',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
)

export type ButtonProps = ComponentPropsWithoutRef<'button'> & VariantProps<typeof buttonVariants>

export function Button({ className, variant, size, ...props }: ButtonProps) {
  return <button className={cn(buttonVariants({ variant, size }), className)} {...props} />
}
