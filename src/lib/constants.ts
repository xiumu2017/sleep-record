import type { Mood, ActivityType } from '../types/sleep'

export const MOOD_OPTIONS: { value: Mood; emoji: string; label: string }[] = [
  { value: 'great', emoji: '😄', label: '很棒' },
  { value: 'good', emoji: '🙂', label: '不错' },
  { value: 'neutral', emoji: '😐', label: '一般' },
  { value: 'bad', emoji: '😔', label: '不好' },
  { value: 'terrible', emoji: '😩', label: '很差' },
]

export const ACTIVITY_OPTIONS: { value: ActivityType; icon: string; label: string }[] = [
  { value: 'phone', icon: 'Smartphone', label: '玩手机' },
  { value: 'screen_tv', icon: 'Tv', label: '看电视/电脑' },
  { value: 'reading', icon: 'BookOpen', label: '阅读' },
  { value: 'exercise', icon: 'Dumbbell', label: '运动' },
  { value: 'meditation', icon: 'Brain', label: '冥想' },
  { value: 'caffeine', icon: 'Coffee', label: '咖啡因' },
  { value: 'alcohol', icon: 'Wine', label: '饮酒' },
  { value: 'heavy_meal', icon: 'UtensilsCrossed', label: '大餐' },
  { value: 'shower', icon: 'ShowerHead', label: '洗澡' },
  { value: 'music', icon: 'Music', label: '听音乐' },
  { value: 'other', icon: 'MoreHorizontal', label: '其他' },
]

export const QUALITY_LABELS = ['', '很差', '较差', '一般', '好', '很好']
export const ENERGY_LABELS = ['', '精疲力竭', '有点累', '还行', '精力充沛', '活力满满']

export const SCORE_LABELS: { min: number; label: string; color: string }[] = [
  { min: 90, label: '优秀', color: 'text-emerald-400' },
  { min: 75, label: '良好', color: 'text-primary-400' },
  { min: 60, label: '一般', color: 'text-yellow-400' },
  { min: 40, label: '较差', color: 'text-orange-400' },
  { min: 0, label: '需要关注', color: 'text-red-400' },
]

export function getScoreInfo(score: number) {
  return SCORE_LABELS.find(s => score >= s.min) ?? SCORE_LABELS[SCORE_LABELS.length - 1]
}
