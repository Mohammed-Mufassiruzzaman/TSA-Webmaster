import type { ComponentPropsWithoutRef, ReactNode } from 'react'
import { Link } from 'react-router'
import { cn } from '@/lib/utils'

export type ButtonVariant = 'primary' | 'accent' | 'ghost' | 'subtle'
export type ButtonSize = 'sm' | 'md' | 'lg'

// Primary is the filled cobalt pill. Secondary is a quiet outline on the paper.
const VARIANT: Record<ButtonVariant, string> = {
  primary: 'bg-accent text-accent-ink hover-fine:bg-accent-2 active:shadow-[3px_3px_0_0_var(--color-ink)]',
  accent: 'bg-accent text-accent-ink hover-fine:bg-accent-2 active:shadow-[3px_3px_0_0_var(--color-ink)]',
  ghost: 'border border-line-2 bg-transparent text-fg hover-fine:border-fg-3 hover-fine:bg-ink/5',
  subtle: 'border border-line bg-surface text-fg hover-fine:border-line-2 hover-fine:bg-paper-2',
}

const SIZE: Record<ButtonSize, string> = {
  sm: 'h-9 px-4 text-[14px]',
  md: 'h-11 px-5 text-[15px]',
  lg: 'h-13 px-7 text-[16px]',
}

export interface ButtonProps extends Omit<ComponentPropsWithoutRef<'button'>, 'type'> {
  variant?: ButtonVariant
  size?: ButtonSize
  // Paths starting with "/" or "#" stay in the site. Other URLs open in a new tab.
  href?: string
  type?: 'button' | 'submit' | 'reset'
  icon?: ReactNode
}

export const buttonClass = (variant: ButtonVariant = 'primary', size: ButtonSize = 'md', className?: string) =>
  cn(
    'inline-flex items-center justify-center gap-2 rounded-full font-medium tracking-[-0.01em] whitespace-nowrap select-none',
    'transition-[transform,background-color,border-color,color] duration-150 ease-out active:scale-[0.97]',
    'disabled:pointer-events-none disabled:opacity-50',
    VARIANT[variant],
    SIZE[size],
    className,
  )

export default function Button({
  variant = 'primary',
  size = 'md',
  href,
  type = 'button',
  icon,
  className,
  children,
  ...props
}: ButtonProps) {
  const classes = buttonClass(variant, size, className)
  const content = (
    <>
      {children}
      {icon}
    </>
  )

  if (href) {
    if (href.startsWith('/')) {
      return (
        <Link to={href} className={classes}>
          {content}
        </Link>
      )
    }
    if (href.startsWith('#')) {
      return (
        <a href={href} className={classes}>
          {content}
        </a>
      )
    }
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={classes}>
        {content}
      </a>
    )
  }

  return (
    <button type={type} className={classes} {...props}>
      {content}
    </button>
  )
}
