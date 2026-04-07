export type Mood = 'great' | 'good' | 'neutral' | 'bad' | 'terrible'

export type ActivityType =
  | 'phone'
  | 'exercise'
  | 'reading'
  | 'meditation'
  | 'screen_tv'
  | 'caffeine'
  | 'alcohol'
  | 'heavy_meal'
  | 'shower'
  | 'music'
  | 'other'

export interface Profile {
  id: string
  display_name: string | null
  timezone: string
  sleep_goal_hours: number
  created_at: string
  updated_at: string
}

export interface SleepRecord {
  id: string
  user_id: string
  sleep_date: string
  sleep_time: string
  wake_time: string
  duration_minutes: number
  quality_rating: number
  energy_level: number
  mood: Mood
  had_dream: boolean
  dream_notes: string | null
  notes: string | null
  sleep_score: number
  created_at: string
  updated_at: string
}

export interface Nap {
  id: string
  record_id: string
  start_time: string
  end_time: string
  duration_minutes: number
  created_at: string
}

export interface PreSleepActivity {
  id: string
  record_id: string
  activity_type: ActivityType
  duration_minutes: number | null
  created_at: string
}

export interface SleepRecordWithRelations extends SleepRecord {
  naps: Nap[]
  pre_sleep_activities: PreSleepActivity[]
}

export interface SleepFormData {
  sleep_date: string
  sleep_time: string
  wake_time: string
  quality_rating: number
  energy_level: number
  mood: Mood
  had_dream: boolean
  dream_notes: string
  notes: string
  activities: ActivityType[]
  naps: { start_time: string; end_time: string }[]
}

export interface ScoreBreakdown {
  duration: number
  quality: number
  consistency: number
  energy: number
  hygiene: number
}

export interface SleepScoreResult {
  total: number
  breakdown: ScoreBreakdown
  suggestions: string[]
  label: string
}
