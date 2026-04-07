import { supabase } from '../lib/supabase'
import { format } from 'date-fns'

export interface DailyStats {
  sleep_date: string
  duration_minutes: number
  quality_rating: number
  sleep_score: number
  energy_level: number
}

export interface ActivityStats {
  activity_type: string
  count: number
  avg_quality: number
}

export async function getDailyStats(
  userId: string,
  startDate: Date,
  endDate: Date,
): Promise<DailyStats[]> {
  const { data, error } = await supabase
    .from('sleep_records')
    .select('sleep_date, duration_minutes, quality_rating, sleep_score, energy_level')
    .eq('user_id', userId)
    .gte('sleep_date', format(startDate, 'yyyy-MM-dd'))
    .lte('sleep_date', format(endDate, 'yyyy-MM-dd'))
    .order('sleep_date', { ascending: true })

  if (error) throw error
  return (data ?? []) as DailyStats[]
}

export async function getActivityCorrelation(
  userId: string,
  startDate: Date,
  endDate: Date,
): Promise<ActivityStats[]> {
  // Get records within the date range
  const { data: records, error: recError } = await supabase
    .from('sleep_records')
    .select('id, quality_rating, sleep_date')
    .eq('user_id', userId)
    .gte('sleep_date', format(startDate, 'yyyy-MM-dd'))
    .lte('sleep_date', format(endDate, 'yyyy-MM-dd'))

  if (recError) throw recError
  if (!records || records.length === 0) return []

  const recordIds = records.map(r => r.id)
  const qualityMap = new Map(records.map(r => [r.id, r.quality_rating]))

  // Get all activities for these records
  const { data: activities, error: actError } = await supabase
    .from('pre_sleep_activities')
    .select('record_id, activity_type')
    .in('record_id', recordIds)

  if (actError) throw actError
  if (!activities || activities.length === 0) return []

  // Aggregate
  const statsMap = new Map<string, { count: number; totalQuality: number }>()
  for (const act of activities) {
    const existing = statsMap.get(act.activity_type) ?? { count: 0, totalQuality: 0 }
    existing.count++
    existing.totalQuality += qualityMap.get(act.record_id) ?? 0
    statsMap.set(act.activity_type, existing)
  }

  return Array.from(statsMap.entries()).map(([activity_type, stats]) => ({
    activity_type,
    count: stats.count,
    avg_quality: Math.round((stats.totalQuality / stats.count) * 10) / 10,
  }))
}

export async function getStreakCount(userId: string): Promise<number> {
  const { data, error } = await supabase
    .from('sleep_records')
    .select('sleep_date')
    .eq('user_id', userId)
    .order('sleep_date', { ascending: false })
    .limit(100)

  if (error) throw error
  if (!data || data.length === 0) return 0

  let streak = 1
  for (let i = 0; i < data.length - 1; i++) {
    const current = new Date(data[i].sleep_date)
    const prev = new Date(data[i + 1].sleep_date)
    const diffDays = Math.round((current.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24))
    if (diffDays === 1) {
      streak++
    } else {
      break
    }
  }

  return streak
}

export async function getAverageStats(
  userId: string,
  startDate: Date,
  endDate: Date,
): Promise<{
  avgDuration: number
  avgQuality: number
  avgScore: number
  avgEnergy: number
  totalRecords: number
}> {
  const stats = await getDailyStats(userId, startDate, endDate)
  if (stats.length === 0) {
    return { avgDuration: 0, avgQuality: 0, avgScore: 0, avgEnergy: 0, totalRecords: 0 }
  }

  const sum = stats.reduce(
    (acc, s) => ({
      duration: acc.duration + s.duration_minutes,
      quality: acc.quality + s.quality_rating,
      score: acc.score + s.sleep_score,
      energy: acc.energy + s.energy_level,
    }),
    { duration: 0, quality: 0, score: 0, energy: 0 },
  )

  const n = stats.length
  return {
    avgDuration: Math.round(sum.duration / n),
    avgQuality: Math.round((sum.quality / n) * 10) / 10,
    avgScore: Math.round(sum.score / n),
    avgEnergy: Math.round((sum.energy / n) * 10) / 10,
    totalRecords: n,
  }
}
