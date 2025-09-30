'use client'

import { format } from 'date-fns'
import { enUS } from 'date-fns/locale'
import { Clock, ExternalLink } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { TaskAuditLogDto, TaskAuditLogDtoActionEnum } from '@/auto/task-service/models'
import Link from 'next/link'
import { useTaskAuditLogsByTaskId } from '../hooks/useTaskAuditLogs'

interface TaskAuditLogMiniProps {
  taskId: number
  className?: string
  maxItems?: number
}

const getActionIcon = (action: TaskAuditLogDtoActionEnum) => {
  const iconClass = "h-3 w-3"
  switch (action) {
    case TaskAuditLogDtoActionEnum.CREATED:
      return <div className={`${iconClass} bg-green-600 rounded-full`} />
    case TaskAuditLogDtoActionEnum.UPDATED:
      return <div className={`${iconClass} bg-blue-600 rounded-full`} />
    case TaskAuditLogDtoActionEnum.DELETED:
      return <div className={`${iconClass} bg-red-600 rounded-full`} />
    case TaskAuditLogDtoActionEnum.STATUSCHANGED:
      return <div className={`${iconClass} bg-purple-600 rounded-full`} />
    case TaskAuditLogDtoActionEnum.ASSIGNED:
      return <div className={`${iconClass} bg-green-600 rounded-full`} />
    case TaskAuditLogDtoActionEnum.UNASSIGNED:
      return <div className={`${iconClass} bg-red-600 rounded-full`} />
    default:
      return <div className={`${iconClass} bg-gray-600 rounded-full`} />
  }
}

const getActionColor = (action: TaskAuditLogDtoActionEnum) => {
  switch (action) {
    case TaskAuditLogDtoActionEnum.CREATED:
      return 'bg-green-100 text-green-700 border-green-200'
    case TaskAuditLogDtoActionEnum.UPDATED:
      return 'bg-blue-100 text-blue-700 border-blue-200'
    case TaskAuditLogDtoActionEnum.DELETED:
      return 'bg-red-100 text-red-700 border-red-200'
    case TaskAuditLogDtoActionEnum.STATUSCHANGED:
      return 'bg-purple-100 text-purple-700 border-purple-200'
    case TaskAuditLogDtoActionEnum.ASSIGNED:
      return 'bg-green-100 text-green-700 border-green-200'
    case TaskAuditLogDtoActionEnum.UNASSIGNED:
      return 'bg-red-100 text-red-700 border-red-200'
    default:
      return 'bg-gray-100 text-gray-700 border-gray-200'
  }
}

interface AuditLogMiniItemProps {
  log: TaskAuditLogDto
}

const AuditLogMiniItem = ({ log }: AuditLogMiniItemProps) => {
  return (
    <div className="flex items-start gap-3 p-3 hover:bg-gray-50 rounded-lg transition-colors">
      <Avatar className="h-6 w-6 mt-0.5">
        <AvatarImage src={log.userAvatar} alt={log.userName} />
        <AvatarFallback className="text-xs">
          {log.userName.split(' ').map(n => n[0]).join('').toUpperCase()}
        </AvatarFallback>
      </Avatar>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          {getActionIcon(log.action)}
          <Badge variant="outline" className={`text-xs ${getActionColor(log.action)}`}>
            {log.actionDisplay}
          </Badge>
          <span className="text-xs text-gray-500">
            {format(new Date(log.createdAt), 'dd/MM HH:mm', { locale: enUS })}
          </span>
        </div>

        <p className="text-xs font-medium text-gray-900 mb-1">{log.userName}</p>
        <p className="text-xs text-gray-600 line-clamp-2">{log.description}</p>

        {log.changesSummary && (
          <p className="text-xs text-blue-600 mt-1 line-clamp-1">
            {log.changesSummary}
          </p>
        )}
      </div>
    </div>
  )
}

export default function TaskAuditLogMini({ taskId, className, maxItems = 5 }: TaskAuditLogMiniProps) {
  const { data, isLoading, error } = useTaskAuditLogsByTaskId(taskId, { limit: maxItems })

  if (error) {
    return (
      <Card className={className}>
        <CardContent className="p-4">
          <p className="text-red-600 text-sm text-center">Cannot load audit history</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className={className}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm flex items-center gap-2">
            <Clock className="h-4 w-4" />
            Recent History
          </CardTitle>
          <Button asChild variant="ghost" size="sm" className="h-auto p-1">
            <Link href={`/tasks/audit?taskId=${taskId}`}>
              <ExternalLink className="h-3 w-3" />
            </Link>
          </Button>
        </div>
      </CardHeader>

      <CardContent className="pt-0">
        {isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="flex items-start gap-3 p-3 animate-pulse">
                <div className="h-6 w-6 bg-gray-200 rounded-full"></div>
                <div className="flex-1 space-y-1">
                  <div className="h-3 bg-gray-200 rounded w-1/4"></div>
                  <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                  <div className="h-2 bg-gray-200 rounded w-3/4"></div>
                </div>
              </div>
            ))}
          </div>
        ) : data?.data && data.data.length > 0 ? (
          <div className="space-y-1">
            <ScrollArea className="h-[200px]">
              <div className="space-y-0">
                {data.data.slice(0, maxItems).map((log) => (
                  <AuditLogMiniItem key={log.id} log={log} />
                ))}
              </div>
            </ScrollArea>

            {data.data.length > maxItems && (
              <div className="pt-2 border-t">
                <Button asChild variant="ghost" size="sm" className="w-full text-xs">
                  <Link href={`/tasks/audit?taskId=${taskId}`}>
                    View All ({data.meta?.total || data.data.length} items)
                  </Link>
                </Button>
              </div>
            )}
          </div>
        ) : (
          <div className="text-center py-4">
            <Clock className="h-8 w-8 text-gray-400 mx-auto mb-2" />
            <p className="text-gray-600 text-xs">No audit history</p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
