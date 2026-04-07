import { supabase } from '../lib/supabase'
import type { SleepRecord, SleepRecordWithRelations, ActivityType } from '../types/sleep'
import type { SleepFormValues } from '../lib/validators'
import { buildSleepWakeTimestamps, differenceInMinutes, parseISO } from '../lib/dates'
import { calculateSleepScore } from '../lib/scoring'

export async function createSleepRecord(
  userId: string,
  data: SleepFormValues,
  goalHours: number,
): Promise<SleepRecord> {
  const { sleepTime, wakeTime } = buildSleepWakeTimestamps(
    data.sleep_date,
    data.sleep_time,
    data.wake_time,
  )
  const durationMinutes = differenceInMinutes(parseISO(wakeTime), parseISO(sleepTime))

  // Get recent records for consistency scoring
  const recentRecords = await getRecentRecords(userId, 7)

  // Build a temporary record to calculate score
  const tempRecord: SleepRecordWithRelations = {
    id: '',
    user_id: userId,
    sleep_date: data.sleep_date,
    sleep_time: sleepTime,
    wake_time: wakeTime,
    duration_minutes: durationMinutes,
    quality_rating: data.quality_rating,
    energy_level: data.energy_level,
    mood: data.mood,
    had_dream: data.had_dream,
    dream_notes: data.dream_notes || null,
    notes: data.notes || null,
    sleep_score: 0,
    created_at: '',
    updated_at: '',
    naps: [],
    pre_sleep_activities: data.activities.map(a => ({
      id: '',
      record_id: '',
      activity_type: a as ActivityType,
      duration_minutes: null,
      created_at: '',
    })),
  }

  const scoreResult = calculateSleepScore(tempRecord, recentRecords, goalHours)

  const { data: record, error } = await supabase
    .from('sleep_records')
    .insert({
      user_id: userId,
      sleep_date: data.sleep_date,
      sleep_time: sleepTime,
      wake_time: wakeTime,
      duration_minutes: durationMinutes,
      quality_rating: data.quality_rating,
      energy_level: data.energy_level,
      mood: data.mood,
      had_dream: data.had_dream,
      dream_notes: data.dream_notes || null,
      notes: data.notes || null,
      sleep_score: scoreResult.total,
    })
    .select()
    .single()

  if (error) throw error

  // Insert activities
  if (data.activities.length > 0) {
    const { error: actError } = await supabase
      .from('pre_sleep_activities')
      .insert(data.activities.map(a => ({
        record_id: record.id,
        activity_type: a,
      })))
    if (actError) throw actError
  }

  // Insert naps
  if (data.naps.length > 0) {
    const napRows = data.naps
      .filter(n => n.start_time && n.end_time)
      .map(n => {
        const napStart = parseISO(n.start_time)
        const napEnd = parseISO(n.end_time)
        return {
          record_id: record.id,
          start_time: n.start_time,
          end_time: n.end_time,
          duration_minutes: differenceInMinutes(napEnd, napStart),
        }
      })
    if (napRows.length > 0) {
      const { error: napError } = await supabase.from('naps').insert(napRows)
      if (napError) throw napError
    }
  }

  return record as SleepRecord
}

export async function getSleepRecords(
  userId: string,
  startDate?: string,
  endDate?: string,
): Promise<SleepRecordWithRelations[]> {
  let query = supabase
    .from('sleep_records')
    .select('*, pre_sleep_activities(*), naps(*)')
    .eq('user_id', userId)
    .order('sleep_date', { ascending: false })

  if (startDate) query = query.gte('sleep_date', startDate)
  if (endDate) query = query.lte('sleep_date', endDate)

  const { data, error } = await query
  if (error) throw error
  return (data ?? []) as SleepRecordWithRelations[]
}

export async function getSleepRecord(id: string): Promise<SleepRecordWithRelations> {
  const { data, error } = await supabase
    .from('sleep_records')
    .select('*, pre_sleep_activities(*), naps(*)')
    .eq('id', id)
    .single()

  if (error) throw error
  return data as SleepRecordWithRelations
}

export async function getRecentRecords(userId: string, days: number): Promise<SleepRecord[]> {
  const startDate = new Date()
  startDate.setDate(startDate.getDate() - days)

  const { data, error } = await supabase
    .from('sleep_records')
    .select('*')
    .eq('user_id', userId)
    .gte('sleep_date', startDate.toISOString().split('T')[0])
    .order('sleep_date', { ascending: false })

  if (error) throw error
  return (data ?? []) as SleepRecord[]
}

export async function updateSleepRecord(
  id: string,
  userId: string,
  data: SleepFormValues,
  goalHours: number,
): Promise<SleepRecord> {
  const { sleepTime, wakeTime } = buildSleepWakeTimestamps(
    data.sleep_date,
    data.sleep_time,
    data.wake_time,
  )
  const durationMinutes = differenceInMinutes(parseISO(wakeTime), parseISO(sleepTime))

  const recentRecords = await getRecentRecords(userId, 7)

  const tempRecord: SleepRecordWithRelations = {
    id,
    user_id: userId,
    sleep_date: data.sleep_date,
    sleep_time: sleepTime,
    wake_time: wakeTime,
    duration_minutes: durationMinutes,
    quality_rating: data.quality_rating,
    energy_level: data.energy_level,
    mood: data.mood,
    had_dream: data.had_dream,
    dream_notes: data.dream_notes || null,
    notes: data.notes || null,
    sleep_score: 0,
    created_at: '',
    updated_at: '',
    naps: [],
    pre_sleep_activities: data.activities.map(a => ({
      id: '',
      record_id: id,
      activity_type: a as ActivityType,
      duration_minutes: null,
      created_at: '',
    })),
  }

  const scoreResult = calculateSleepScore(tempRecord, recentRecords, goalHours)

  const { data: record, error } = await supabase
    .from('sleep_records')
    .update({
      sleep_date: data.sleep_date,
      sleep_time: sleepTime,
      wake_time: wakeTime,
      duration_minutes: durationMinutes,
      quality_rating: data.quality_rating,
      energy_level: data.energy_level,
      mood: data.mood,
      had_dream: data.had_dream,
      dream_notes: data.dream_notes || null,
      notes: data.notes || null,
      sleep_score: scoreResult.total,
    })
    .eq('id', id)
    .select()
    .single()

  if (error) throw error

  // Replace activities
  await supabase.from('pre_sleep_activities').delete().eq('record_id', id)
  if (data.activities.length > 0) {
    await supabase.from('pre_sleep_activities').insert(
      data.activities.map(a => ({ record_id: id, activity_type: a })),
    )
  }

  // Replace naps
  await supabase.from('naps').delete().eq('record_id', id)
  if (data.naps.length > 0) {
    const napRows = data.naps.filter(n => n.start_time && n.end_time).map(n => ({
      record_id: id,
      start_time: n.start_time,
      end_time: n.end_time,
      duration_minutes: differenceInMinutes(parseISO(n.end_time), parseISO(n.start_time)),
    }))
    if (napRows.length > 0) {
      await supabase.from('naps').insert(napRows)
    }
  }

  return record as SleepRecord
}

export async function deleteSleepRecord(id: string): Promise<void> {
  const { error } = await supabase.from('sleep_records').delete().eq('id', id)
  if (error) throw error
}
