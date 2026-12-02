import type { ButtonHTMLAttributes, ReactNode } from 'react'

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'ghost' | 'outline' | 'danger'
  size?: 'sm' | 'md' | 'lg'
  children: ReactNode
}

const variants: Record<NonNullable<Props['variant']>, string> = {
  primary:
    'bg-[#318616] text-white hover:bg-[#267012] active:scale-[0.98] disabled:bg-[#cfcfcf] disabled:text-white',
  secondary: 'bg-navy text-white hover:bg-navy-800 disabled:bg-[#cfcfcf]',
  ghost: 'bg-mint text-teal-dark hover:bg-[#d8efce]',
  outline: 'border border-[#e0e0e0] bg-white text-navy hover:bg-[#f7f7f7]',
  danger: 'bg-rose-50 text-rose-600 hover:bg-rose-100',
}

const sizes: Record<NonNullable<Props['size']>, string> = {
  sm: 'h-9 px-3 text-sm',
  md: 'h-11 px-4 text-sm',
  lg: 'h-12 px-5 text-[15px]',
}

export function Button({ variant = 'primary', size = 'md', className = '', children, ...rest }: Props) {
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-xl font-bold tracking-tight transition duration-150 disabled:cursor-not-allowed ${variants[variant]} ${sizes[size]} ${className}`}
      {...rest}
    >
      {children}
    </button>
  )
}
