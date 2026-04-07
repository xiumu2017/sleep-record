import { useState, useEffect } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { LogOut, Moon, Sun, Download } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { useProfile } from '../hooks/useProfile'
import { useSleepRecords } from '../hooks/useSleepRecords'
import { updateProfile } from '../services/profile.service'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { Spinner } from '../components/ui/Spinner'

export function SettingsPage() {
  const { user, signOut } = useAuth()
  const { data: profile, isLoading } = useProfile()
  const { data: records } = useSleepRecords()
  const queryClient = useQueryClient()

  const [name, setName] = useState('')
  const [goalHours, setGoalHours] = useState(8)
  const [saving, setSaving] = useState(false)
  const [isDark, setIsDark] = useState(true)

  useEffect(() => {
    if (profile) {
      setName(profile.display_name ?? '')
      setGoalHours(profile.sleep_goal_hours)
    }
  }, [profile])

  const handleSave = async () => {
    if (!user) return
    setSaving(true)
    await updateProfile(user.id, {
      display_name: name,
      sleep_goal_hours: goalHours,
    })
    queryClient.invalidateQueries({ queryKey: ['profile'] })
    setSaving(false)
  }

  const handleExport = () => {
    if (!records || records.length === 0) return
    const headers = ['日期', '入睡', '起床', '时长(分钟)', '质量', '精力', '心情', '评分', '备注']
    const rows = records.map(r => [
      r.sleep_date,
      new Date(r.sleep_time).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }),
      new Date(r.wake_time).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }),
      r.duration_minutes,
      r.quality_rating,
      r.energy_level,
      r.mood,
      r.sleep_score,
      r.notes ?? '',
    ])
    const csv = [headers, ...rows].map(row => row.join(',')).join('\n')
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `sleep-records-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  if (isLoading) {
    return <div className="flex justify-center py-12"><Spinner className="w-6 h-6" /></div>
  }

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold">设置</h1>

      {/* Profile */}
      <Card className="space-y-4">
        <h2 className="text-sm font-medium text-surface-300">个人资料</h2>
        <Input
          id="name"
          label="昵称"
          value={name}
          onChange={e => setName(e.target.value)}
          placeholder="输入你的昵称"
        />
        <div className="space-y-1.5">
          <label className="block text-sm font-medium text-surface-300">
            睡眠目标: {goalHours} 小时
          </label>
          <input
            type="range"
            min={5}
            max={12}
            step={0.5}
            value={goalHours}
            onChange={e => setGoalHours(parseFloat(e.target.value))}
            className="w-full accent-primary-500"
          />
          <div className="flex justify-between text-xs text-surface-500">
            <span>5h</span>
            <span>12h</span>
          </div>
        </div>
        <Button onClick={handleSave} disabled={saving}>
          {saving ? '保存中...' : '保存设置'}
        </Button>
      </Card>

      {/* Theme */}
      <Card className="space-y-3">
        <h2 className="text-sm font-medium text-surface-300">外观</h2>
        <div className="flex gap-3">
          <button
            onClick={() => setIsDark(true)}
            className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl border transition-colors ${
              isDark ? 'bg-primary-500/20 border-primary-500/50 text-primary-300' : 'bg-surface-800 border-surface-600 text-surface-400'
            }`}
          >
            <Moon className="w-4 h-4" />
            深色
          </button>
          <button
            onClick={() => setIsDark(false)}
            className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl border transition-colors ${
              !isDark ? 'bg-primary-500/20 border-primary-500/50 text-primary-300' : 'bg-surface-800 border-surface-600 text-surface-400'
            }`}
          >
            <Sun className="w-4 h-4" />
            浅色
          </button>
        </div>
      </Card>

      {/* Export */}
      <Card className="space-y-3">
        <h2 className="text-sm font-medium text-surface-300">数据管理</h2>
        <Button variant="secondary" onClick={handleExport} className="gap-2">
          <Download className="w-4 h-4" />
          导出为 CSV
        </Button>
      </Card>

      {/* Account */}
      <Card className="space-y-3">
        <h2 className="text-sm font-medium text-surface-300">账号</h2>
        <p className="text-sm text-surface-400">{user?.email}</p>
        <Button variant="danger" onClick={signOut} className="gap-2">
          <LogOut className="w-4 h-4" />
          退出登录
        </Button>
      </Card>
    </div>
  )
}
