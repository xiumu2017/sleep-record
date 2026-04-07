import { z } from 'zod'

export const sleepFormSchema = z.object({
  sleep_date: z.string().min(1, '请选择日期'),
  sleep_time: z.string().min(1, '请选择入睡时间'),
  wake_time: z.string().min(1, '请选择起床时间'),
  quality_rating: z.number().min(1, '请评价睡眠质量').max(5),
  energy_level: z.number().min(1, '请评价精力水平').max(5),
  mood: z.enum(['great', 'good', 'neutral', 'bad', 'terrible']),
  had_dream: z.boolean(),
  dream_notes: z.string(),
  notes: z.string(),
  activities: z.array(z.enum([
    'phone','exercise','reading','meditation','screen_tv',
    'caffeine','alcohol','heavy_meal','shower','music','other',
  ])),
  naps: z.array(z.object({
    start_time: z.string(),
    end_time: z.string(),
  })),
})

export type SleepFormValues = z.infer<typeof sleepFormSchema>
