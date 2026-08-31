import { forwardRef } from 'react'
import type { ButtonHTMLAttributes } from 'react'

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger'
type Size = 'sm' | 'md' | 'lg'

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: Size
}

const base =
  'font-body font-bold rounded-control cursor-pointer inline-flex items-center justify-center gap-2 ' +
  'transition-[transform,background-color,border-color,color,filter] duration-150 ease-signal ' +
  'disabled:cursor-not-allowed'

const sizes: Record<Size, string> = {
  sm: 'text-[14px] px-[18px] py-[10px]',
  md: 'text-[15px] px-[22px] py-3',
  lg: 'text-[16px] px-[26px] py-[14px]',
}

const variants: Record<Variant, string> = {
  // Solid vermilion, white text, hover press + lift
  primary:
    'text-white bg-signal border-hair border-signal ' +
    'hover:bg-signal-press hover:border-signal-press hover:-translate-y-0.5 active:translate-y-0 ' +
    'disabled:bg-disabled-bg disabled:border-disabled-bg disabled:text-disabled-text disabled:translate-y-0',
  // Transparent, 1.5px ink border, hover fills ink
  secondary:
    'text-ink bg-transparent border-hair border-ink ' +
    'hover:bg-ink hover:text-canvas hover:-translate-y-0.5 active:translate-y-0 ' +
    'disabled:bg-disabled-bg disabled:border-disabled-bg disabled:text-disabled-text disabled:translate-y-0',
  // Link-style, 2px vermilion underline
  ghost:
    'text-ink bg-transparent border-0 border-b-2 border-signal rounded-none px-1 py-2 ' +
    'hover:text-signal disabled:text-disabled-text',
  // Destructive — rose fill
  danger:
    'text-white bg-negative border-hair border-negative ' +
    'hover:brightness-95 active:translate-y-0 ' +
    'disabled:bg-disabled-bg disabled:border-disabled-bg disabled:text-disabled-text',
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'primary', size = 'md', className = '', ...rest },
  ref,
) {
  const sizeClass = variant === 'ghost' ? '' : sizes[size]
  return (
    <button
      ref={ref}
      className={`${base} ${sizeClass} ${variants[variant]} ${className}`}
      {...rest}
    />
  )
})
