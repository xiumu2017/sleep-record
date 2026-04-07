import { forwardRef, type InputHTMLAttributes } from 'react'
import { cn } from '../../lib/utils'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, id, ...props }, ref) => {
    return (
      <div className="space-y-1.5">
        {label && (
          <label htmlFor={id} className="block text-sm font-medium text-surface-300">
            {label}
          </label>
        )}
        <input
          ref={ref}
          id={id}
          className={cn(
            'w-full rounded-xl bg-surface-800 border border-surface-600 px-4 py-2.5 text-surface-100 placeholder:text-surface-500 transition-colors',
            'focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500/50',
            error && 'border-red-500 focus:border-red-500 focus:ring-red-500/50',
            className,
          )}
          {...props}
        />
        {error && <p className="text-sm text-red-400">{error}</p>}
      </div>
    )
  },
)

Input.displayName = 'Input'
export { Input }
