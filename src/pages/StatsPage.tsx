import { useState, useMemo } from 'react'
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine,
  CartesianGrid,
} from 'recharts'
import { useDailyStats, useAverageStats, useActivityCorrelation } from '../hooks/useStats'
import { useProfile } from '../hooks/useProfile'
import { Card } from '../components/ui/Card'
import { Spinner } from '../components/ui/Spinner'
import { EmptyState } from '../components/ui/EmptyState'
import { getDateRange, formatDateShort, formatDuration } from '../lib/dates'
import { ACTIVITY_OPTIONS } from '../lib/constants'

type Period = '7d' | '30d' | '90d'

export function StatsPage() {
  const [period, setPeriod] = useState<Period>('30d')
  const { start, end } = useMemo(() => getDateRange(period), [period])
  const { data: daily, isLoading } = useDailyStats(start, end)
  const { data: averages } = useAverageStats(start, end)
  const { data: activityStats } = useActivityCorrelation(start, end)
  const { data: profile } = useProfile()
  const goalHours = profile?.sleep_goal_hours ?? 8

  if (isLoading) {
    return <div className="flex justify-center py-12"><Spinner className="w-6 h-6" /></div>
  }

  const chartData = (daily ?? []).map(d => ({
    date: formatDateShort(d.sleep_date),
    hours: Math.round((d.duration_minutes / 60) * 10) / 10,
    quality: d.quality_rating,
    score: d.sleep_score,
    energy: d.energy_level,
  }))

  const actData = (activityStats ?? []).map(a => ({
    name: ACTIVITY_OPTIONS.find(o => o.value === a.activity_type)?.label ?? a.activity_type,
    avgQuality: a.avg_quality,
    count: a.count,
  })).sort((a, b) => b.avgQuality - a.avgQuality)

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold">统计分析</h1>

      {/* Period Selector */}
      <div className="flex gap-2">
        {(['7d', '30d', '90d'] as Period[]).map(p => (
          <button
            key={p}
            onClick={() => setPeriod(p)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
              period === p
                ? 'bg-primary-500 text-white'
                : 'bg-surface-800 text-surface-400 hover:text-surface-200'
            }`}
          >
            {p === '7d' ? '7 天' : p === '30d' ? '30 天' : '90 天'}
          </button>
        ))}
      </div>

      {!daily || daily.length === 0 ? (
        <EmptyState title="暂无数据" description="开始记录睡眠后，这里会出现分析图表" />
      ) : (
        <>
          {/* Average Cards */}
          {averages && (
            <div className="grid grid-cols-2 gap-3">
              <Card className="text-center py-3">
                <p className="text-2xl font-bold text-primary-400">{formatDuration(averages.avgDuration)}</p>
                <p className="text-xs text-surface-400">平均时长</p>
              </Card>
              <Card className="text-center py-3">
                <p className="text-2xl font-bold text-emerald-400">{averages.avgScore}</p>
                <p className="text-xs text-surface-400">平均评分</p>
              </Card>
              <Card className="text-center py-3">
                <p className="text-2xl font-bold text-yellow-400">{averages.avgQuality.toFixed(1)}</p>
                <p className="text-xs text-surface-400">平均质量</p>
              </Card>
              <Card className="text-center py-3">
                <p className="text-2xl font-bold text-orange-400">{averages.totalRecords}</p>
                <p className="text-xs text-surface-400">记录天数</p>
              </Card>
            </div>
          )}

          {/* Duration Chart */}
          <Card>
            <h2 className="text-sm font-medium text-surface-300 mb-4">睡眠时长趋势</h2>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="date" tick={{ fill: '#94a3b8', fontSize: 11 }} tickLine={false} />
                <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} tickLine={false} domain={[0, 12]} unit="h" />
                <Tooltip
                  contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '12px', fontSize: '12px' }}
                  labelStyle={{ color: '#94a3b8' }}
                  formatter={(value: number) => [`${value} 小时`, '时长']}
                />
                <ReferenceLine y={goalHours} stroke="#818cf8" strokeDasharray="5 5" label={{ value: '目标', fill: '#818cf8', fontSize: 11 }} />
                <Line type="monotone" dataKey="hours" stroke="#818cf8" strokeWidth={2} dot={{ fill: '#818cf8', r: 3 }} activeDot={{ r: 5 }} />
              </LineChart>
            </ResponsiveContainer>
          </Card>

          {/* Score Chart */}
          <Card>
            <h2 className="text-sm font-medium text-surface-300 mb-4">睡眠评分趋势</h2>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="date" tick={{ fill: '#94a3b8', fontSize: 11 }} tickLine={false} />
                <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} tickLine={false} domain={[0, 100]} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '12px', fontSize: '12px' }}
                  formatter={(value: number) => [`${value} 分`, '评分']}
                />
                <Bar dataKey="score" fill="#818cf8" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Card>

          {/* Quality Chart */}
          <Card>
            <h2 className="text-sm font-medium text-surface-300 mb-4">睡眠质量趋势</h2>
            <ResponsiveContainer width="100%" height={180}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="date" tick={{ fill: '#94a3b8', fontSize: 11 }} tickLine={false} />
                <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} tickLine={false} domain={[0, 5]} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '12px', fontSize: '12px' }}
                  formatter={(value: number) => [`${value}`, '质量']}
                />
                <Line type="monotone" dataKey="quality" stroke="#34d399" strokeWidth={2} dot={{ fill: '#34d399', r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </Card>

          {/* Activity Correlation */}
          {actData.length > 0 && (
            <Card>
              <h2 className="text-sm font-medium text-surface-300 mb-4">睡前活动与睡眠质量关联</h2>
              <ResponsiveContainer width="100%" height={actData.length * 40 + 20}>
                <BarChart data={actData} layout="vertical">
                  <XAxis type="number" domain={[0, 5]} tick={{ fill: '#94a3b8', fontSize: 11 }} />
                  <YAxis type="category" dataKey="name" tick={{ fill: '#94a3b8', fontSize: 11 }} width={80} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '12px', fontSize: '12px' }}
                    formatter={(value: number) => [`${value}`, '平均质量']}
                  />
                  <Bar dataKey="avgQuality" fill="#818cf8" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </Card>
          )}
        </>
      )}
    </div>
  )
}
