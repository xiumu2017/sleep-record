import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useNavigate, useParams } from 'react-router'
import { ChevronLeft } from 'lucide-react'
import { sleepFormSchema, type SleepFormValues } from '../../lib/validators'
import { useCreateSleepRecord, useUpdateSleepRecord, useSleepRecord } from '../../hooks/useSleepRecords'
import { useProfile } from '../../hooks/useProfile'
import { ACTIVITY_OPTIONS, QUALITY_LABELS, ENERGY_LABELS } from '../../lib/constants'
import { todaySleepDate, formatDuration, differenceInMinutes, parseISO, buildSleepWakeTimestamps } from '../../lib/dates'
import { Button } from '../ui/Button'
import { Input } from '../ui/Input'
import { Rating } from '../ui/Rating'
import { ChipGroup } from '../ui/ChipGroup'
import { MoodSelector } from '../ui/MoodSelector'
import { Spinner } from '../ui/Spinner'

export function SleepForm() {
  const navigate = useNavigate()
  const { id } = useParams()
  const isEdit = !!id
  const { data: existing, isLoading: loadingRecord } = useSleepRecord(id)
  const { data: profile } = useProfile()
  const createMutation = useCreateSleepRecord()
  const updateMutation = useUpdateSleepRecord()

  const form = useForm<SleepFormValues>({
    resolver: zodResolver(sleepFormSchema),
    defaultValues: {
      sleep_date: todaySleepDate(),
      sleep_time: '23:00',
      wake_time: '07:00',
      quality_rating: 0,
      energy_level: 0,
      mood: 'neutral',
      had_dream: false,
      dream_notes: '',
      notes: '',
      activities: [],
      naps: [],
    },
    values: isEdit && existing ? {
      sleep_date: existing.sleep_date,
      sleep_time: new Date(existing.sleep_time).toTimeString().slice(0, 5),
      wake_time: new Date(existing.wake_time).toTimeString().slice(0, 5),
      quality_rating: existing.quality_rating,
      energy_level: existing.energy_level,
      mood: existing.mood,
      had_dream: existing.had_dream,
      dream_notes: existing.dream_notes ?? '',
      notes: existing.notes ?? '',
      activities: existing.pre_sleep_activities.map(a => a.activity_type),
      naps: existing.naps.map(n => ({
        start_time: n.start_time,
        end_time: n.end_time,
      })),
    } : undefined,
  })

  const watchSleepTime = form.watch('sleep_time')
  const watchWakeTime = form.watch('wake_time')
  const watchSleepDate = form.watch('sleep_date')
  const watchHadDream = form.watch('had_dream')

  // Calculate live duration
  let liveDuration = 0
  try {
    const { sleepTime, wakeTime } = buildSleepWakeTimestamps(watchSleepDate, watchSleepTime, watchWakeTime)
    liveDuration = differenceInMinutes(parseISO(wakeTime), parseISO(sleepTime))
  } catch {
    // Invalid input, ignore
  }

  const onSubmit = async (values: SleepFormValues) => {
    const goalHours = profile?.sleep_goal_hours ?? 8

    if (isEdit && id) {
      await updateMutation.mutateAsync({ id, data: values, goalHours })
    } else {
      await createMutation.mutateAsync({ data: values, goalHours })
    }
    navigate('/dashboard')
  }

  if (isEdit && loadingRecord) {
    return <div className="flex justify-center py-12"><Spinner className="w-6 h-6" /></div>
  }

  const isPending = createMutation.isPending || updateMutation.isPending

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button type="button" onClick={() => navigate(-1)} className="text-surface-400 hover:text-surface-200">
          <ChevronLeft className="w-6 h-6" />
        </button>
        <h1 className="text-xl font-bold">{isEdit ? '编辑记录' : '记录睡眠'}</h1>
      </div>

      {/* Date */}
      <Input
        id="sleep_date"
        label="日期"
        type="date"
        {...form.register('sleep_date')}
        error={form.formState.errors.sleep_date?.message}
      />

      {/* Sleep & Wake Time */}
      <div className="grid grid-cols-2 gap-4">
        <Input
          id="sleep_time"
          label="入睡时间"
          type="time"
          {...form.register('sleep_time')}
          error={form.formState.errors.sleep_time?.message}
        />
        <Input
          id="wake_time"
          label="起床时间"
          type="time"
          {...form.register('wake_time')}
          error={form.formState.errors.wake_time?.message}
        />
      </div>

      {/* Duration Display */}
      {liveDuration > 0 && (
        <div className="text-center py-3 glass-card">
          <p className="text-sm text-surface-400">睡眠时长</p>
          <p className="text-2xl font-bold text-primary-400">{formatDuration(liveDuration)}</p>
        </div>
      )}

      {/* Quality Rating */}
      <div className="space-y-2">
        <label className="block text-sm font-medium text-surface-300">睡眠质量</label>
        <Controller
          name="quality_rating"
          control={form.control}
          render={({ field }) => (
            <Rating
              value={field.value}
              onChange={field.onChange}
              labels={QUALITY_LABELS}
            />
          )}
        />
        {form.formState.errors.quality_rating && (
          <p className="text-sm text-red-400">{form.formState.errors.quality_rating.message}</p>
        )}
      </div>

      {/* Energy Level */}
      <div className="space-y-2">
        <label className="block text-sm font-medium text-surface-300">今天精力水平</label>
        <Controller
          name="energy_level"
          control={form.control}
          render={({ field }) => (
            <Rating
              value={field.value}
              onChange={field.onChange}
              labels={ENERGY_LABELS}
            />
          )}
        />
      </div>

      {/* Mood */}
      <div className="space-y-2">
        <label className="block text-sm font-medium text-surface-300">今天心情</label>
        <Controller
          name="mood"
          control={form.control}
          render={({ field }) => (
            <MoodSelector value={field.value} onChange={field.onChange} />
          )}
        />
      </div>

      {/* Pre-sleep Activities */}
      <div className="space-y-2">
        <label className="block text-sm font-medium text-surface-300">睡前活动</label>
        <Controller
          name="activities"
          control={form.control}
          render={({ field }) => (
            <ChipGroup
              options={ACTIVITY_OPTIONS.map(a => ({ value: a.value, label: a.label }))}
              selected={field.value}
              onChange={field.onChange}
            />
          )}
        />
      </div>

      {/* Dream */}
      <div className="space-y-3">
        <label className="flex items-center gap-3 cursor-pointer">
          <input
            type="checkbox"
            {...form.register('had_dream')}
            className="w-5 h-5 rounded border-surface-600 bg-surface-800 text-primary-500 focus:ring-primary-500/50"
          />
          <span className="text-sm font-medium text-surface-300">做了梦</span>
        </label>
        {watchHadDream && (
          <textarea
            {...form.register('dream_notes')}
            placeholder="记录一下梦的内容..."
            rows={2}
            className="w-full rounded-xl bg-surface-800 border border-surface-600 px-4 py-2.5 text-surface-100 placeholder:text-surface-500 focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500/50 resize-none"
          />
        )}
      </div>

      {/* Notes */}
      <div className="space-y-1.5">
        <label className="block text-sm font-medium text-surface-300">备注</label>
        <textarea
          {...form.register('notes')}
          placeholder="其他想记录的..."
          rows={2}
          className="w-full rounded-xl bg-surface-800 border border-surface-600 px-4 py-2.5 text-surface-100 placeholder:text-surface-500 focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500/50 resize-none"
        />
      </div>

      {/* Submit */}
      <Button type="submit" className="w-full" size="lg" disabled={isPending}>
        {isPending ? '保存中...' : isEdit ? '更新记录' : '保存记录'}
      </Button>
    </form>
  )
}
