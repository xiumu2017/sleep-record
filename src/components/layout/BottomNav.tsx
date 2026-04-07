import { NavLink } from 'react-router'
import { LayoutDashboard, PenSquare, BarChart3, Settings } from 'lucide-react'
import { cn } from '../../lib/utils'

const TABS = [
  { to: '/dashboard', label: '首页', icon: LayoutDashboard },
  { to: '/record', label: '记录', icon: PenSquare },
  { to: '/stats', label: '统计', icon: BarChart3 },
  { to: '/settings', label: '设置', icon: Settings },
]

export function BottomNav() {
  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-surface-900/95 backdrop-blur-md border-t border-surface-700/50 z-30 safe-area-bottom">
      <div className="flex items-center justify-around h-16">
        {TABS.map(tab => (
          <NavLink
            key={tab.to}
            to={tab.to}
            className={({ isActive }) =>
              cn(
                'flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-lg transition-colors min-w-[4rem]',
                isActive ? 'text-primary-400' : 'text-surface-500',
              )
            }
          >
            <tab.icon className="w-5 h-5" />
            <span className="text-[11px] font-medium">{tab.label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  )
}
