import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useAuth } from '../contexts/AuthContext'
import {
  getSleepRecords,
  getSleepRecord,
  createSleepRecord,
  updateSleepRecord,
  deleteSleepRecord,
} from '../services/sleep.service'
import type { SleepFormValues } from '../lib/validators'

export function useSleepRecords(startDate?: string, endDate?: string) {
  const { user } = useAuth()
  return useQuery({
    queryKey: ['sleep-records', user?.id, startDate, endDate],
    queryFn: () => getSleepRecords(user!.id, startDate, endDate),
    enabled: !!user,
  })
}

export function useSleepRecord(id: string | undefined) {
  return useQuery({
    queryKey: ['sleep-record', id],
    queryFn: () => getSleepRecord(id!),
    enabled: !!id,
  })
}

export function useCreateSleepRecord() {
  const { user } = useAuth()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ data, goalHours }: { data: SleepFormValues; goalHours: number }) =>
      createSleepRecord(user!.id, data, goalHours),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sleep-records'] })
      queryClient.invalidateQueries({ queryKey: ['stats'] })
      queryClient.invalidateQueries({ queryKey: ['streak'] })
    },
  })
}

export function useUpdateSleepRecord() {
  const { user } = useAuth()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data, goalHours }: { id: string; data: SleepFormValues; goalHours: number }) =>
      updateSleepRecord(id, user!.id, data, goalHours),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['sleep-records'] })
      queryClient.invalidateQueries({ queryKey: ['sleep-record', variables.id] })
      queryClient.invalidateQueries({ queryKey: ['stats'] })
    },
  })
}

export function useDeleteSleepRecord() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => deleteSleepRecord(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sleep-records'] })
      queryClient.invalidateQueries({ queryKey: ['stats'] })
      queryClient.invalidateQueries({ queryKey: ['streak'] })
    },
  })
}
