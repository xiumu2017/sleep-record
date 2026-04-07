import type { SleepRecord, SleepRecordWithRelations, ScoreBreakdown, SleepScoreResult, ActivityType } from '../types/sleep'
import { parseISO } from 'date-fns'

const GOOD_ACTIVITIES: ActivityType[] = ['meditation', 'reading', 'shower', 'music']
const BAD_ACTIVITIES: ActivityType[] = ['phone', 'screen_tv', 'caffeine', 'alcohol']

function calcDurationScore(durationMinutes: number, goalHours: number): number {
  const goalMinutes = goalHours * 60
  const diff = Math.abs(durationMinutes - goalMinutes)
  if (diff <= 15) return 35
  const penalty = Math.floor(diff / 15) * 3
  return Math.max(0, 35 - penalty)
}

function calcQualityScore(rating: number): number {
  const map: Record<number, number> = { 5: 25, 4: 20, 3: 15, 2: 8, 1: 0 }
  return map[rating] ?? 0
}

function calcConsistencyScore(
  currentSleepTime: string,
  recentRecords: SleepRecord[],
): number {
  if (recentRecords.length < 2) return 15 // Not enough data, give benefit of doubt

  const currentMinutes = getMinutesFromMidnight(currentSleepTime)
  const recentMinutes = recentRecords.map(r => getMinutesFromMidnight(r.sleep_time))
  const avg = recentMinutes.reduce((a, b) => a + b, 0) / recentMinutes.length
  const diff = Math.abs(currentMinutes - avg)

  if (diff <= 30) return 15
  if (diff <= 60) return 10
  if (diff <= 120) return 5
  return 0
}

function getMinutesFromMidnight(isoString: string): number {
  const dt = parseISO(isoString)
  let minutes = dt.getHours() * 60 + dt.getMinutes()
  // Normalize: if before 6am, add 24h to keep ordering correct
  if (minutes < 360) minutes += 1440
  return minutes
}

function calcEnergyScore(level: number): number {
  const map: Record<number, number> = { 5: 15, 4: 12, 3: 9, 2: 5, 1: 0 }
  return map[level] ?? 0
}

function calcHygieneScore(activities: ActivityType[]): number {
  let score = 5 // Start at midpoint
  for (const a of activities) {
    if (GOOD_ACTIVITIES.includes(a)) score += 2
    if (BAD_ACTIVITIES.includes(a)) score -= 2
  }
  return Math.max(0, Math.min(10, score))
}

function generateSuggestions(breakdown: ScoreBreakdown, activities: ActivityType[]): string[] {
  const suggestions: string[] = []

  if (breakdown.duration < 20) {
    suggestions.push('试试今晚早睡 30 分钟，让身体得到充足的休息')
  }
  if (breakdown.consistency < 10) {
    suggestions.push('这周的就寝时间波动较大，尽量保持在固定时间 +/- 30 分钟')
  }
  if (breakdown.hygiene < 5) {
    if (activities.includes('phone')) {
      suggestions.push('睡前 1 小时放下手机，蓝光会抑制褪黑素分泌')
    }
    if (activities.includes('caffeine')) {
      suggestions.push('下午 2 点后避免摄入咖啡因，它的半衰期长达 6 小时')
    }
  }
  if (breakdown.quality < 15) {
    suggestions.push('考虑睡前进行冥想或阅读等放松活动，有助于提高睡眠质量')
  }
  if (breakdown.energy < 9) {
    suggestions.push('精力不足可能与睡眠深度有关，保持规律作息有助于改善')
  }

  return suggestions.slice(0, 3)
}

function getLabel(total: number): string {
  if (total >= 90) return '优秀'
  if (total >= 75) return '良好'
  if (total >= 60) return '一般'
  if (total >= 40) return '较差'
  return '需要关注'
}

export function calculateSleepScore(
  record: SleepRecordWithRelations | SleepRecord,
  recentRecords: SleepRecord[],
  goalHours: number = 8,
): SleepScoreResult {
  const activities = 'pre_sleep_activities' in record
    ? (record as SleepRecordWithRelations).pre_sleep_activities.map(a => a.activity_type)
    : []

  const breakdown: ScoreBreakdown = {
    duration: calcDurationScore(record.duration_minutes, goalHours),
    quality: calcQualityScore(record.quality_rating),
    consistency: calcConsistencyScore(record.sleep_time, recentRecords),
    energy: calcEnergyScore(record.energy_level),
    hygiene: calcHygieneScore(activities),
  }

  const total = breakdown.duration + breakdown.quality + breakdown.consistency + breakdown.energy + breakdown.hygiene
  const suggestions = generateSuggestions(breakdown, activities)

  return { total, breakdown, suggestions, label: getLabel(total) }
}
