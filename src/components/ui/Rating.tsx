import { cn } from '../../lib/utils'

interface RatingProps {
  value: number
  onChange?: (value: number) => void
  max?: number
  labels?: string[]
  readonly?: boolean
  size?: 'sm' | 'md' | 'lg'
}

export function Rating({ value, onChange, max = 5, labels, readonly, size = 'md' }: RatingProps) {
  const sizes = { sm: 'w-8 h-8 text-sm', md: 'w-10 h-10 text-base', lg: 'w-12 h-12 text-lg' }

  return (
    <div className="space-y-1">
      <div className="flex gap-2">
        {Array.from({ length: max }, (_, i) => i + 1).map(n => (
          <button
            key={n}
            type="button"
            onClick={() => !readonly && onChange?.(n)}
            className={cn(
              'rounded-full flex items-center justify-center transition-all duration-200',
              sizes[size],
              n <= value
                ? 'bg-primary-500 text-white shadow-md shadow-primary-500/30'
                : 'bg-surface-700 text-surface-400 hover:bg-surface-600',
              readonly && 'pointer-events-none',
            )}
          >
            {n}
          </button>
        ))}
      </div>
      {labels && value > 0 && value <= labels.length && (
        <p className="text-sm text-surface-400">{labels[value]}</p>
      )}
    </div>
  )
}
