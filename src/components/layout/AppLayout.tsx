import { Outlet } from 'react-router'
import { BottomNav } from './BottomNav'

export function AppLayout() {
  return (
    <div className="min-h-screen bg-surface-950 pb-20 lg:pb-0 lg:pl-64">
      <Sidebar />
      <main className="max-w-2xl mx-auto px-4 py-6">
        <Outlet />
      </main>
      <BottomNav />
    </div>
  )
}

function Sidebar() {
  return (
    <aside className="hidden lg:flex fixed left-0 top-0 h-screen w-64 bg-surface-900 border-r border-surface-700/50 flex-col z-30">
      <div className="p-6">
        <h1 className="text-xl font-bold text-surface-100 flex items-center gap-2">
          <span className="text-primary-400">&#9790;</span>
          Sleep Record
        </h1>
        <p className="text-xs text-surface-500 mt-1">让睡眠成为第一优先级</p>
      </div>
      <nav className="flex-1 px-3">
        <SidebarLinks />
      </nav>
    </aside>
  )
}

import { NavLink } from 'react-router'
import { LayoutDashboard, PenSquare, BarChart3, Clock, Settings } from 'lucide-react'
import { cn } from '../../lib/utils'

const NAV_ITEMS = [
  { to: '/dashboard', label: '仪表盘', icon: LayoutDashboard },
  { to: '/record', label: '记录睡眠', icon: PenSquare },
  { to: '/stats', label: '统计分析', icon: BarChart3 },
  { to: '/history', label: '历史记录', icon: Clock },
  { to: '/settings', label: '设置', icon: Settings },
]

function SidebarLinks() {
  return (
    <div className="space-y-1">
      {NAV_ITEMS.map(item => (
        <NavLink
          key={item.to}
          to={item.to}
          className={({ isActive }) =>
            cn(
              'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors',
              isActive
                ? 'bg-primary-500/15 text-primary-300'
                : 'text-surface-400 hover:text-surface-200 hover:bg-surface-800',
            )
          }
        >
          <item.icon className="w-5 h-5" />
          {item.label}
        </NavLink>
      ))}
    </div>
  )
}
