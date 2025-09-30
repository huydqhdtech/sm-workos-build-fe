'use client'

import { useState } from 'react'
import { format } from 'date-fns'
import { enUS } from 'date-fns/locale'
import {
  Clock,
  User,
  FileText,
  Edit,
  Trash2,
  UserPlus,
  UserMinus,
  Calendar,
  Flag,
  FolderOpen,
  MessageSquare,
  ChevronDown,
  ChevronRight,
  Search,
  Filter,
  Loader2
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { ScrollArea } from '@/components/ui/scroll-area'
import { useTaskAuditLogs, useTaskAuditLogsByTaskId, useTaskAuditLogsByProjectId, useTaskAuditLogsByUserId } from '../hooks/useTaskAuditLogs'
import { TaskAuditLogDto, TaskAuditLogDtoActionEnum } from '@/auto/task-service/models'

interface TaskAuditLogProps {
  taskId?: number
  projectId?: number
  userId?: number
  className?: string
}

// Helper function to format field names in a user-friendly way
const formatFieldName = (fieldName: string): string => {
  const fieldMap: Record<string, string> = {
    'name': 'Task Name',
    'description': 'Description',
    'statusId': 'Status',
    'assigneeId': 'Assignee',
    'dueDate': 'Due Date',
    'projectId': 'Project',
    'taskTypeId': 'Task Type',
    'departmentId': 'Department',
    'reporterId': 'Reporter',
    'priority': 'Priority',
    'parentId': 'Parent Task'
  }
  return fieldMap[fieldName] || fieldName.charAt(0).toUpperCase() + fieldName.slice(1)
}

// Helper function to format field values in a user-friendly way
const formatFieldValue = (value: any, fieldName: string): string => {
  if (value === null || value === undefined) return 'Not set'
  if (typeof value === 'boolean') return value ? 'Yes' : 'No'
  if (typeof value === 'string' && value.trim() === '') return 'Empty'

  // Date fields formatting
  if ((fieldName.includes('Date') || fieldName.includes('At')) && value) {
    try {
      return format(new Date(value), 'dd/MM/yyyy HH:mm', { locale: enUS })
    } catch {
      return value.toString()
    }
  }

  // ID fields formatting
  if (fieldName.endsWith('Id') && typeof value === 'number') {
    const idMap: Record<string, string> = {
      'statusId': 'Status',
      'assigneeId': 'User',
      'projectId': 'Project',
      'taskTypeId': 'Task Type',
      'departmentId': 'Department',
      'reporterId': 'Reporter',
      'parentId': 'Task'
    }
    const prefix = idMap[fieldName] || 'ID'
    return `${prefix} #${value}`
  }

  return value.toString()
}

// Component to render change details in a user-friendly way
const ChangeDetails = ({ oldValues, newValues }: { oldValues?: any, newValues?: any }) => {
  if (!oldValues && !newValues) return null

  const changes: Array<{ field: string, oldValue: any, newValue: any }> = []

  // Collect all changed fields
  const allFields = new Set([
    ...Object.keys(oldValues || {}),
    ...Object.keys(newValues || {})
  ])

  allFields.forEach(field => {
    const oldVal = oldValues?.[field]
    const newVal = newValues?.[field]
    if (oldVal !== newVal) {
      changes.push({ field, oldValue: oldVal, newValue: newVal })
    }
  })

  if (changes.length === 0) return null

  return (
    <div className="space-y-3">
      {changes.map(({ field, oldValue, newValue }) => {
        const isCreation = oldValue === undefined
        const isDeletion = newValue === undefined

        return (
          <div key={field} className="bg-white border rounded-lg p-3 shadow-sm">
            <div className="flex items-center gap-2 mb-3">
              {isCreation ? (
                <FileText className="h-4 w-4 text-green-500" />
              ) : isDeletion ? (
                <Trash2 className="h-4 w-4 text-red-500" />
              ) : (
                <Edit className="h-4 w-4 text-blue-500" />
              )}
              <span className="font-medium text-sm text-gray-900">
                {formatFieldName(field)}
              </span>
              {isCreation && (
                <Badge variant="outline" className="text-xs bg-green-50 text-green-700 border-green-200">
                  Added
                </Badge>
              )}
              {isDeletion && (
                <Badge variant="outline" className="text-xs bg-red-50 text-red-700 border-red-200">
                  Removed
                </Badge>
              )}
              {!isCreation && !isDeletion && (
                <Badge variant="outline" className="text-xs bg-blue-50 text-blue-700 border-blue-200">
                  Changed
                </Badge>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {oldValue !== undefined && (
                <div className="space-y-1">
                  <p className="text-xs font-medium text-red-600 flex items-center gap-1">
                    <span className="w-2 h-2 bg-red-500 rounded-full"></span>
                    Previous Value
                  </p>
                  <div className="bg-red-50 border border-red-200 rounded p-3 transition-colors">
                    <span className="text-sm text-red-800 font-medium">
                      {formatFieldValue(oldValue, field)}
                    </span>
                  </div>
                </div>
              )}

              {newValue !== undefined && (
                <div className="space-y-1">
                  <p className="text-xs font-medium text-green-600 flex items-center gap-1">
                    <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                    New Value
                  </p>
                  <div className="bg-green-50 border border-green-200 rounded p-3 transition-colors">
                    <span className="text-sm text-green-800 font-medium">
                      {formatFieldValue(newValue, field)}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}

const getActionIcon = (action: TaskAuditLogDtoActionEnum) => {
  switch (action) {
    case TaskAuditLogDtoActionEnum.CREATED:
      return <FileText className="h-4 w-4 text-green-600" />
    case TaskAuditLogDtoActionEnum.UPDATED:
      return <Edit className="h-4 w-4 text-blue-600" />
    case TaskAuditLogDtoActionEnum.DELETED:
      return <Trash2 className="h-4 w-4 text-red-600" />
    case TaskAuditLogDtoActionEnum.STATUSCHANGED:
      return <Flag className="h-4 w-4 text-purple-600" />
    case TaskAuditLogDtoActionEnum.ASSIGNED:
      return <UserPlus className="h-4 w-4 text-green-600" />
    case TaskAuditLogDtoActionEnum.UNASSIGNED:
      return <UserMinus className="h-4 w-4 text-red-600" />
    case TaskAuditLogDtoActionEnum.DUEDATECHANGED:
      return <Calendar className="h-4 w-4 text-orange-600" />
    case TaskAuditLogDtoActionEnum.PRIORITYCHANGED:
      return <Flag className="h-4 w-4 text-yellow-600" />
    case TaskAuditLogDtoActionEnum.MOVEDTOPROJECT:
      return <FolderOpen className="h-4 w-4 text-indigo-600" />
    case TaskAuditLogDtoActionEnum.COMMENTADDED:
    case TaskAuditLogDtoActionEnum.COMMENTUPDATED:
    case TaskAuditLogDtoActionEnum.COMMENTDELETED:
      return <MessageSquare className="h-4 w-4 text-blue-600" />
    default:
      return <Clock className="h-4 w-4 text-gray-600" />
  }
}

const getActionColor = (action: TaskAuditLogDtoActionEnum) => {
  switch (action) {
    case TaskAuditLogDtoActionEnum.CREATED:
      return 'bg-green-100 text-green-800 border-green-200'
    case TaskAuditLogDtoActionEnum.UPDATED:
      return 'bg-blue-100 text-blue-800 border-blue-200'
    case TaskAuditLogDtoActionEnum.DELETED:
      return 'bg-red-100 text-red-800 border-red-200'
    case TaskAuditLogDtoActionEnum.STATUSCHANGED:
      return 'bg-purple-100 text-purple-800 border-purple-200'
    case TaskAuditLogDtoActionEnum.ASSIGNED:
      return 'bg-green-100 text-green-800 border-green-200'
    case TaskAuditLogDtoActionEnum.UNASSIGNED:
      return 'bg-red-100 text-red-800 border-red-200'
    case TaskAuditLogDtoActionEnum.DUEDATECHANGED:
      return 'bg-orange-100 text-orange-800 border-orange-200'
    case TaskAuditLogDtoActionEnum.PRIORITYCHANGED:
      return 'bg-yellow-100 text-yellow-800 border-yellow-200'
    case TaskAuditLogDtoActionEnum.MOVEDTOPROJECT:
      return 'bg-indigo-100 text-indigo-800 border-indigo-200'
    default:
      return 'bg-gray-100 text-gray-800 border-gray-200'
  }
}

interface AuditLogItemProps {
  log: TaskAuditLogDto
}

const AuditLogItem = ({ log }: AuditLogItemProps) => {
  const [isExpanded, setIsExpanded] = useState(false)
  const hasDetails = log.oldValues || log.newValues || log.metadata

  return (
    <div className="p-4 hover:bg-gray-50 transition-colors border-b border-gray-100 last:border-b-0">
      <div className="flex items-start gap-3">
        <Avatar className="h-8 w-8 mt-1">
          <AvatarImage src={log.userAvatar} alt={log.userName} />
          <AvatarFallback className="text-xs">
            {log.userName.split(' ').map(n => n[0]).join('').toUpperCase()}
          </AvatarFallback>
        </Avatar>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2">
            {getActionIcon(log.action)}
            <Badge variant="outline" className={getActionColor(log.action)}>
              {log.actionDisplay}
            </Badge>
            <span className="text-sm text-gray-500">
              {format(new Date(log.createdAt), 'dd/MM/yyyy HH:mm', { locale: enUS })}
            </span>
          </div>

          <div className="flex items-center gap-2 mb-2">
            <span className="font-medium text-sm">{log.userName}</span>
            <span className="text-gray-500 text-sm">({log.userEmail})</span>
          </div>

          <p className="text-sm text-gray-700 mb-2">{log.description}</p>

          {log.changesSummary && (
            <p className="text-sm text-blue-600 bg-blue-50 p-2 rounded border border-blue-200">
              {log.changesSummary}
            </p>
          )}

          {hasDetails && (
            <Collapsible open={isExpanded} onOpenChange={setIsExpanded}>
              <CollapsibleTrigger asChild>
                <Button variant="ghost" size="sm" className="mt-2 p-0 h-auto">
                  {isExpanded ? (
                    <ChevronDown className="h-4 w-4 mr-1" />
                  ) : (
                    <ChevronRight className="h-4 w-4 mr-1" />
                  )}
                  Change Details
                </Button>
              </CollapsibleTrigger>
              <CollapsibleContent className="mt-2">
                <div className="bg-gray-50 p-3 rounded border space-y-4">
                  {/* User-friendly change details */}
                  <ChangeDetails oldValues={log.oldValues} newValues={log.newValues} />

                  {/* Metadata section */}
                  {log.metadata && (
                    <div className="bg-white border rounded-lg p-3">
                      <div className="flex items-center gap-2 mb-2">
                        <FileText className="h-4 w-4 text-blue-500" />
                        <span className="font-medium text-sm text-gray-900">Additional Information</span>
                      </div>
                      <div className="bg-blue-50 border border-blue-200 rounded p-2">
                        <div className="space-y-1">
                          {Object.entries(log.metadata).map(([key, value]) => (
                            <div key={key} className="flex justify-between items-center">
                              <span className="text-xs font-medium text-blue-700 capitalize">
                                {key.replace(/([A-Z])/g, ' $1').trim()}:
                              </span>
                              <span className="text-xs text-blue-800">
                                {typeof value === 'object' ? JSON.stringify(value) : String(value)}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* IP Address */}
                  {log.ipAddress && (
                    <div className="flex items-center gap-2 text-xs text-gray-500">
                      <span className="font-medium">IP Address:</span>
                      <code className="bg-gray-200 px-2 py-1 rounded text-gray-700">
                        {log.ipAddress}
                      </code>
                    </div>
                  )}
                </div>
              </CollapsibleContent>
            </Collapsible>
          )}
        </div>
      </div>
    </div>
  )
}

export default function TaskAuditLog({ taskId, projectId, userId, className }: TaskAuditLogProps) {
  const [search, setSearch] = useState('')
  const [actionFilter, setActionFilter] = useState<string>('')
  const [page, setPage] = useState(1)
  const limit = 20

  // Prepare query options - only include non-empty values
  const queryOptions = {
    search: search.trim() !== '' ? search : undefined,
    action: actionFilter.trim() !== '' ? actionFilter : undefined,
    page,
    limit
  }

  // Choose the appropriate hook based on props
  const { data, isLoading, error, refetch } = taskId
    ? useTaskAuditLogsByTaskId(taskId, queryOptions)
    : projectId
      ? useTaskAuditLogsByProjectId(projectId, queryOptions)
      : userId
        ? useTaskAuditLogsByUserId(userId, queryOptions)
        : useTaskAuditLogs(queryOptions)

  const handleSearchChange = (value: string) => {
    setSearch(value)
    setPage(1) // Reset to first page when searching
  }

  const handleActionFilterChange = (value: string) => {
    setActionFilter(value === 'all' ? '' : value)
    setPage(1) // Reset to first page when filtering
  }

  const actionOptions = [
    { value: 'all', label: 'All Actions' },
    { value: TaskAuditLogDtoActionEnum.CREATED, label: 'Created' },
    { value: TaskAuditLogDtoActionEnum.UPDATED, label: 'Updated' },
    { value: TaskAuditLogDtoActionEnum.DELETED, label: 'Deleted' },
    { value: TaskAuditLogDtoActionEnum.STATUSCHANGED, label: 'Status Changed' },
    { value: TaskAuditLogDtoActionEnum.ASSIGNED, label: 'Assigned' },
    { value: TaskAuditLogDtoActionEnum.UNASSIGNED, label: 'Unassigned' },
    { value: TaskAuditLogDtoActionEnum.DUEDATECHANGED, label: 'Due Date Changed' },
    { value: TaskAuditLogDtoActionEnum.PRIORITYCHANGED, label: 'Priority Changed' },
    { value: TaskAuditLogDtoActionEnum.MOVEDTOPROJECT, label: 'Moved to Project' },
    { value: TaskAuditLogDtoActionEnum.COMMENTADDED, label: 'Comment Added' },
  ]

  if (error) {
    return (
      <div className={className}>
        <div className="p-6">
          <div className="text-center">
            <p className="text-red-600 mb-4">Error loading audit history</p>
            <Button onClick={() => refetch()} variant="outline">
              Try Again
            </Button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className={className}>
      <div className="p-6">
        <div className="flex items-center gap-2 mb-6">
          <Clock className="h-5 w-5" />
          <h3 className="text-lg font-medium text-gray-900">Audit History</h3>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Search in history..."
              value={search}
              onChange={(e) => handleSearchChange(e.target.value)}
              className="pl-10"
            />
          </div>

          <Select value={actionFilter || 'all'} onValueChange={handleActionFilterChange}>
            <SelectTrigger className="w-full sm:w-[200px]">
              <Filter className="h-4 w-4 mr-2" />
              <SelectValue placeholder="Filter by action" />
            </SelectTrigger>
            <SelectContent>
              {actionOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        {isLoading ? (
          <div className="space-y-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="border rounded-lg p-4 animate-pulse">
                <div className="flex items-start gap-3">
                  <div className="h-8 w-8 bg-gray-200 rounded-full"></div>
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-gray-200 rounded w-1/4"></div>
                    <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                    <div className="h-3 bg-gray-200 rounded w-3/4"></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : data?.data && data.data.length > 0 ? (
          <div className="space-y-4">
            <div className="divide-y divide-gray-100 rounded-lg bg-white shadow-sm border max-h-[600px] overflow-y-auto">
              {data.data.map((log) => (
                <AuditLogItem key={log.id} log={log} />
              ))}
            </div>

            {/* Pagination */}
            {data.meta && data.meta.totalPages > 1 && (
              <div className="flex items-center justify-between pt-4 border-t">
                <p className="text-sm text-gray-600">
                  Page {data.meta.page} of {data.meta.totalPages}
                  ({data.meta.total} items)
                </p>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage(page - 1)}
                    disabled={page <= 1}
                  >
                    Previous
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage(page + 1)}
                    disabled={page >= (data.meta.totalPages || 1)}
                  >
                    Next
                  </Button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="text-center py-8">
            <Clock className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No audit history
            </h3>
            <p className="text-gray-600">
              There are currently no audit logs to display.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
