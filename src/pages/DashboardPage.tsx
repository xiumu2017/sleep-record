import { Link } from 'react-router'
import { Moon, PenSquare, TrendingUp, Flame, ArrowRight } from 'lucide-react'
import { useSleepRecords } from '../hooks/useSleepRecords'
import { useStreak } from '../hooks/useStats'
import { useProfile } from '../hooks/useProfile'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { EmptyState } from '../components/ui/EmptyState'
import { Spinner } from '../components/ui/Spinner'
import { getScoreInfo } from '../lib/constants'
import { formatDuration, formatTime, formatDate, formatDateShort, subDays, format } from '../lib/dates'

export function DashboardPage() {
  const weekStart = format(subDays(new Date(), 6), 'yyyy-MM-dd')
  const today = format(new Date(), 'yyyy-MM-dd')
  const { data: records, isLoading } = useSleepRecords(weekStart, today)
  const { data: streak } = useStreak()
  const { data: profile } = useProfile()

  if (isLoading) {
    return <div className="flex justify-center py-12"><Spinner className="w-6 h-6" /></div>
  }

  const lastRecord = records?.[0]
  const greeting = getGreeting()
  const displayName = profile?.display_name

  return (
    <div className="space-y-6">
      {/* Greeting */}
      <div>
        <h1 className="text-2xl font-bold">
          {greeting}{displayName ? `，${displayName}` : ''}
        </h1>
        <p className="text-surface-400 text-sm mt-1">让我们看看你的睡眠状况</p>
      </div>

      {/* Quick Action */}
      <Link to="/record">
        <Button size="lg" className="w-full gap-2">
          <PenSquare className="w-5 h-5" />
          记录今晚的睡眠
        </Button>
      </Link>

      {!lastRecord ? (
        <EmptyState
          title="还没有睡眠记录"
          description="开始记录你的第一晚睡眠吧"
        />
      ) : (
        <>
          {/* Today's Score */}
          <Card className="text-center py-6">
            <p className="text-sm text-surface-400 mb-2">最近一晚睡眠评分</p>
            <div className="relative inline-flex items-center justify-center">
              <svg className="w-32 h-32 -rotate-90" viewBox="0 0 120 120">
                <circle cx="60" cy="60" r="52" fill="none" stroke="currentColor" strokeWidth="8" className="text-surface-700" />
                <circle
                  cx="60" cy="60" r="52" fill="none"
                  stroke="currentColor" strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={`${(lastRecord.sleep_score / 100) * 327} 327`}
                  className={getScoreInfo(lastRecord.sleep_score).color}
                />
              </svg>
              <div className="absolute">
                <p className="text-3xl font-bold">{lastRecord.sleep_score}</p>
                <p className={`text-xs font-medium ${getScoreInfo(lastRecord.sleep_score).color}`}>
                  {getScoreInfo(lastRecord.sleep_score).label}
                </p>
              </div>
            </div>
            <p className="text-sm text-surface-400 mt-2">{formatDate(lastRecord.sleep_date)}</p>
          </Card>

          {/* Stats Row */}
          <div className="grid grid-cols-3 gap-3">
            <Card className="text-center py-3">
              <Moon className="w-4 h-4 text-primary-400 mx-auto mb-1" />
              <p className="text-lg font-bold">{formatTime(lastRecord.sleep_time)}</p>
              <p className="text-xs text-surface-400">入睡</p>
            </Card>
            <Card className="text-center py-3">
              <TrendingUp className="w-4 h-4 text-emerald-400 mx-auto mb-1" />
              <p className="text-lg font-bold">{formatDuration(lastRecord.duration_minutes)}</p>
              <p className="text-xs text-surface-400">时长</p>
            </Card>
            <Card className="text-center py-3">
              <Flame className="w-4 h-4 text-orange-400 mx-auto mb-1" />
              <p className="text-lg font-bold">{streak ?? 0}</p>
              <p className="text-xs text-surface-400">连续天数</p>
            </Card>
          </div>

          {/* Week Mini Chart */}
          {records && records.length > 0 && (
            <Card>
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-sm font-medium text-surface-300">本周睡眠时长</h2>
                <Link to="/stats" className="text-xs text-primary-400 flex items-center gap-1">
                  查看详情 <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
              <div className="flex items-end gap-2 h-24">
                {getLast7Days().map(date => {
                  const rec = records.find(r => r.sleep_date === date)
                  const hours = rec ? rec.duration_minutes / 60 : 0
                  const maxH = 12
                  const pct = Math.min(hours / maxH, 1)
                  return (
                    <div key={date} className="flex-1 flex flex-col items-center gap-1">
                      <div className="w-full flex items-end" style={{ height: '80px' }}>
                        <div
                          className={`w-full rounded-t-md transition-all ${rec ? 'bg-primary-500/70' : 'bg-surface-700'}`}
                          style={{ height: `${Math.max(pct * 100, 4)}%` }}
                        />
                      </div>
                      <span className="text-[10px] text-surface-500">{formatDateShort(date)}</span>
                    </div>
                  )
                })}
              </div>
            </Card>
          )}
        </>
      )}
    </div>
  )
}

function getGreeting(): string {
  const hour = new Date().getHours()
  if (hour < 6) return '夜深了'
  if (hour < 12) return '早上好'
  if (hour < 18) return '下午好'
  return '晚上好'
}

function getLast7Days(): string[] {
  const days: string[] = []
  for (let i = 6; i >= 0; i--) {
    days.push(format(subDays(new Date(), i), 'yyyy-MM-dd'))
  }
  return days
}
