import {
  format,
  differenceInMinutes,
  parseISO,
  startOfWeek,
  endOfWeek,
  startOfMonth,
  endOfMonth,
  subDays,
  isAfter,
  isBefore,
  parse,
} from 'date-fns'
import { zhCN } from 'date-fns/locale'

export function formatTime(isoString: string): string {
  return format(parseISO(isoString), 'HH:mm')
}

export function formatDate(isoString: string): string {
  return format(parseISO(isoString), 'M月d日 EEEE', { locale: zhCN })
}

export function formatDateShort(dateStr: string): string {
  return format(parseISO(dateStr), 'M/d')
}

export function calcDurationMinutes(sleepTime: string, wakeTime: string): number {
  return differenceInMinutes(parseISO(wakeTime), parseISO(sleepTime))
}

export function formatDuration(minutes: number): string {
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  if (h === 0) return `${m}分钟`
  if (m === 0) return `${h}小时`
  return `${h}小时${m}分钟`
}

export function formatHours(minutes: number): string {
  return (minutes / 60).toFixed(1)
}

/** Derive the "sleep date" — if bedtime is before 6 AM, it belongs to the previous day */
export function deriveSleepDate(sleepTimeISO: string): string {
  const dt = parseISO(sleepTimeISO)
  const hour = dt.getHours()
  const dateToUse = hour < 6 ? subDays(dt, 1) : dt
  return format(dateToUse, 'yyyy-MM-dd')
}

/** Build an ISO timestamp from a date string and a time string like "23:30" */
export function buildTimestamp(dateStr: string, timeStr: string): string {
  const dt = parse(`${dateStr} ${timeStr}`, 'yyyy-MM-dd HH:mm', new Date())
  return dt.toISOString()
}

/** Combine sleep_date + time into proper timestamps, handling overnight */
export function buildSleepWakeTimestamps(
  sleepDate: string,
  sleepTimeStr: string,
  wakeTimeStr: string,
): { sleepTime: string; wakeTime: string } {
  const sleepHour = parseInt(sleepTimeStr.split(':')[0], 10)
  // If sleep time is before 6am, it's technically on the next day from the sleep_date
  // but we keep it on the sleep_date for simplicity
  const sleepDateObj = parseISO(sleepDate)

  let sleepDt: Date
  if (sleepHour < 6) {
    // Early morning of the next day
    const nextDay = subDays(sleepDateObj, -1)
    sleepDt = parse(`${format(nextDay, 'yyyy-MM-dd')} ${sleepTimeStr}`, 'yyyy-MM-dd HH:mm', new Date())
  } else {
    sleepDt = parse(`${sleepDate} ${sleepTimeStr}`, 'yyyy-MM-dd HH:mm', new Date())
  }

  // Wake time is always on the day after sleep_date (or same day if sleep is early morning)
  let wakeDt = parse(`${format(subDays(sleepDateObj, -1), 'yyyy-MM-dd')} ${wakeTimeStr}`, 'yyyy-MM-dd HH:mm', new Date())

  // If wake is before sleep, push wake to next day
  if (isBefore(wakeDt, sleepDt)) {
    wakeDt = parse(`${format(subDays(parseISO(sleepDate), -2), 'yyyy-MM-dd')} ${wakeTimeStr}`, 'yyyy-MM-dd HH:mm', new Date())
  }

  return {
    sleepTime: sleepDt.toISOString(),
    wakeTime: wakeDt.toISOString(),
  }
}

export function getDateRange(period: '7d' | '30d' | '90d' | 'all') {
  const now = new Date()
  switch (period) {
    case '7d': return { start: subDays(now, 7), end: now }
    case '30d': return { start: subDays(now, 30), end: now }
    case '90d': return { start: subDays(now, 90), end: now }
    case 'all': return { start: new Date('2020-01-01'), end: now }
  }
}

export function getCurrentWeekRange() {
  const now = new Date()
  return {
    start: startOfWeek(now, { weekStartsOn: 1 }),
    end: endOfWeek(now, { weekStartsOn: 1 }),
  }
}

export function getCurrentMonthRange() {
  const now = new Date()
  return { start: startOfMonth(now), end: endOfMonth(now) }
}

export function todaySleepDate(): string {
  return format(new Date(), 'yyyy-MM-dd')
}

export { format, parseISO, isAfter, isBefore, subDays, differenceInMinutes }
