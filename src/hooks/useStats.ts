import { useQuery } from '@tanstack/react-query'
import { useAuth } from '../contexts/AuthContext'
import {
  getDailyStats,
  getActivityCorrelation,
  getStreakCount,
  getAverageStats,
} from '../services/stats.service'

export function useDailyStats(startDate: Date, endDate: Date) {
  const { user } = useAuth()
  return useQuery({
    queryKey: ['stats', 'daily', user?.id, startDate.toISOString(), endDate.toISOString()],
    queryFn: () => getDailyStats(user!.id, startDate, endDate),
    enabled: !!user,
  })
}

export function useActivityCorrelation(startDate: Date, endDate: Date) {
  const { user } = useAuth()
  return useQuery({
    queryKey: ['stats', 'activities', user?.id, startDate.toISOString(), endDate.toISOString()],
    queryFn: () => getActivityCorrelation(user!.id, startDate, endDate),
    enabled: !!user,
  })
}

export function useStreak() {
  const { user } = useAuth()
  return useQuery({
    queryKey: ['streak', user?.id],
    queryFn: () => getStreakCount(user!.id),
    enabled: !!user,
  })
}

export function useAverageStats(startDate: Date, endDate: Date) {
  const { user } = useAuth()
  return useQuery({
    queryKey: ['stats', 'averages', user?.id, startDate.toISOString(), endDate.toISOString()],
    queryFn: () => getAverageStats(user!.id, startDate, endDate),
    enabled: !!user,
  })
}
