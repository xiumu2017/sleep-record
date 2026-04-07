import { Link, useNavigate } from 'react-router'
import { Trash2, Edit } from 'lucide-react'
import { useSleepRecords, useDeleteSleepRecord } from '../hooks/useSleepRecords'
import { Card } from '../components/ui/Card'
import { Spinner } from '../components/ui/Spinner'
import { EmptyState } from '../components/ui/EmptyState'
import { Button } from '../components/ui/Button'
import { formatDate, formatTime, formatDuration } from '../lib/dates'
import { getScoreInfo, MOOD_OPTIONS } from '../lib/constants'

export function HistoryPage() {
  const { data: records, isLoading } = useSleepRecords()
  const deleteMutation = useDeleteSleepRecord()
  const navigate = useNavigate()

  if (isLoading) {
    return <div className="flex justify-center py-12"><Spinner className="w-6 h-6" /></div>
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold">历史记录</h1>
        <Link to="/record">
          <Button size="sm">新增记录</Button>
        </Link>
      </div>

      {!records || records.length === 0 ? (
        <EmptyState title="暂无记录" description="开始记录你的睡眠吧" />
      ) : (
        <div className="space-y-3">
          {records.map(record => {
            const scoreInfo = getScoreInfo(record.sleep_score)
            const moodEmoji = MOOD_OPTIONS.find(m => m.value === record.mood)?.emoji ?? ''

            return (
              <Card key={record.id} className="relative">
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-surface-400">{formatDate(record.sleep_date)}</p>
                    <div className="flex items-center gap-4 mt-1">
                      <span className="text-surface-200">
                        {formatTime(record.sleep_time)} - {formatTime(record.wake_time)}
                      </span>
                      <span className="text-sm text-surface-400">
                        {formatDuration(record.duration_minutes)}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 mt-2">
                      <span className={`text-sm font-medium ${scoreInfo.color}`}>
                        {record.sleep_score}分 {scoreInfo.label}
                      </span>
                      <span className="text-sm">
                        {'★'.repeat(record.quality_rating)}{'☆'.repeat(5 - record.quality_rating)}
                      </span>
                      <span>{moodEmoji}</span>
                    </div>
                    {record.notes && (
                      <p className="text-xs text-surface-500 mt-1 truncate">{record.notes}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-1 ml-3">
                    <button
                      onClick={() => navigate(`/record/${record.id}`)}
                      className="p-2 text-surface-400 hover:text-surface-200 transition-colors"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => {
                        if (confirm('确定删除这条记录吗？')) {
                          deleteMutation.mutate(record.id)
                        }
                      }}
                      className="p-2 text-surface-400 hover:text-red-400 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
