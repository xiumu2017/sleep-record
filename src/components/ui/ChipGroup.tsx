import { cn } from '../../lib/utils'

interface ChipGroupProps {
  options: { value: string; label: string }[]
  selected: string[]
  onChange: (selected: string[]) => void
}

export function ChipGroup({ options, selected, onChange }: ChipGroupProps) {
  const toggle = (value: string) => {
    if (selected.includes(value)) {
      onChange(selected.filter(s => s !== value))
    } else {
      onChange([...selected, value])
    }
  }

  return (
    <div className="flex flex-wrap gap-2">
      {options.map(opt => (
        <button
          key={opt.value}
          type="button"
          onClick={() => toggle(opt.value)}
          className={cn(
            'px-3 py-1.5 rounded-full text-sm font-medium transition-all duration-200',
            selected.includes(opt.value)
              ? 'bg-primary-500/20 text-primary-300 border border-primary-500/50'
              : 'bg-surface-700 text-surface-400 border border-surface-600 hover:border-surface-500',
          )}
        >
          {opt.label}
        </button>
      ))}
    </div>
  )
}
