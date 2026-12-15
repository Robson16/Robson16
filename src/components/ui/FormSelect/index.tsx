import { ComponentProps } from 'react'

interface FormSelectProps extends ComponentProps<'select'> {
  hasError?: boolean
}

export function FormSelect({
  hasError = false,
  className = '',
  children,
  ...props
}: FormSelectProps) {
  return (
    <select
      aria-invalid={hasError || undefined}
      className={`w-full rounded-lg border bg-zinc-950 px-3.5 py-2.5 text-sm text-zinc-100 transition-colors focus:outline-none disabled:cursor-not-allowed disabled:opacity-50 ${
        hasError
          ? 'border-red-500/70 focus:border-red-500'
          : 'border-zinc-800 focus:border-emerald-600'
      } ${className}`}
      {...props}
    >
      {children}
    </select>
  )
}
