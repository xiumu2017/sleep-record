import type { ReactNode } from 'react'
import { cn } from '../../lib/utils'

interface CardProps {
  children: ReactNode
  className?: string
  onClick?: () => void
}

export function Card({ children, className, onClick }: CardProps) {
  return (
    <div
      onClick={onClick}
      className={cn(
        'glass-card p-4',
        onClick && 'cursor-pointer hover:bg-surface-700/60 transition-colors',
        className,
      )}
    >
      {children}
    </div>
  )
}
