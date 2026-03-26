import { ButtonHTMLAttributes, ReactNode } from 'react'
import { cn } from '../../lib/utils'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost'
  size?: 'sm' | 'md' | 'lg'
  isLoading?: boolean
  children: ReactNode
}

export function Button({
  variant = 'primary',
  size = 'md',
  isLoading = false,
  className,
  disabled,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      disabled={disabled || isLoading}
      className={cn(
        'inline-flex items-center justify-center font-semibold rounded-xl transition-all duration-150',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2',
        'disabled:opacity-50 disabled:cursor-not-allowed disabled:scale-100',
        'active:scale-95',
        // Sizes
        size === 'sm' && 'px-3 py-1.5 text-sm gap-1.5',
        size === 'md' && 'px-5 py-2.5 text-base gap-2',
        size === 'lg' && 'px-7 py-3.5 text-lg gap-2.5',
        // Variants
        variant === 'primary' && [
          'bg-green-500 text-white hover:bg-green-600 active:bg-green-700',
          'focus-visible:ring-green-500',
        ],
        variant === 'secondary' && [
          'bg-slate-100 text-slate-800 hover:bg-slate-200 active:bg-slate-300',
          'focus-visible:ring-slate-400',
        ],
        variant === 'ghost' && [
          'bg-transparent text-slate-600 hover:bg-slate-100 active:bg-slate-200',
          'focus-visible:ring-slate-400',
        ],
        className
      )}
      {...props}
    >
      {isLoading ? (
        <span className="inline-block w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
      ) : null}
      {children}
    </button>
  )
}
