import { cn } from '../../lib/utils'
import type { Mood } from '../../types/sleep'
import { MOOD_OPTIONS } from '../../lib/constants'

interface MoodSelectorProps {
  value: Mood
  onChange: (mood: Mood) => void
}

export function MoodSelector({ value, onChange }: MoodSelectorProps) {
  return (
    <div className="flex gap-2">
      {MOOD_OPTIONS.map(opt => (
        <button
          key={opt.value}
          type="button"
          onClick={() => onChange(opt.value)}
          className={cn(
            'flex-1 flex flex-col items-center gap-1 py-3 rounded-xl transition-all duration-200',
            value === opt.value
              ? 'bg-primary-500/20 border border-primary-500/50 scale-105'
              : 'bg-surface-700 border border-surface-600 hover:border-surface-500',
          )}
        >
          <span className="text-2xl">{opt.emoji}</span>
          <span className="text-xs text-surface-300">{opt.label}</span>
        </button>
      ))}
    </div>
  )
}
