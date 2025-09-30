import { ApiAuto } from "@/auto"
import { QUERY_KEY } from "@/constants/api"
import { useQuery } from "@tanstack/react-query"

interface UseTaskAuditLogsOptions {
  search?: string
  from?: string
  to?: string
  page?: number
  limit?: number
  taskId?: number
  userId?: number
  projectId?: number
  action?: string
}

const getTaskAuditLogs = async (options: UseTaskAuditLogsOptions = {}) => {
  const response = await ApiAuto.task.taskAuditLog.taskAuditLogControllerGetAllAuditLogs(
    options.search, // search
    options.from, // from
    options.to, // to
    options.page || 1,
    options.limit || 20,
    options.taskId, // taskId
    options.userId, // userId
    options.projectId, // projectId
    options.action && options.action.trim() !== '' ? options.action : undefined  // action - only send if not empty
  )
  return response.data
}

export const useTaskAuditLogs = (options: UseTaskAuditLogsOptions = {}) => {
  return useQuery({
    queryKey: [QUERY_KEY.TaskAuditLogs, options],
    queryFn: () => getTaskAuditLogs(options),
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  })
}

// Hook for getting audit logs for a specific task
export const useTaskAuditLogsByTaskId = (taskId: number, options: Omit<UseTaskAuditLogsOptions, 'taskId'> = {}) => {
  const getTaskAuditLogsByTaskId = async () => {
    const response = await ApiAuto.task.taskAuditLog.taskAuditLogControllerGetAllAuditLogs(
      options.search, // search
      options.from, // from
      options.to, // to
      options.page || 1,
      options.limit || 20,
      taskId, // taskId filter
      undefined, // userId
      undefined, // projectId
      options.action && options.action.trim() !== '' ? options.action : undefined  // action - only send if not empty
    )
    return response.data
  }

  return useQuery({
    queryKey: [QUERY_KEY.TaskAuditLogs, 'task', taskId, options],
    queryFn: getTaskAuditLogsByTaskId,
    staleTime: 3 * 60 * 1000, // 3 minutes
    gcTime: 5 * 60 * 1000, // 5 minutes
    enabled: !!taskId,
  })
}

// Hook for getting audit logs for a specific project
export const useTaskAuditLogsByProjectId = (projectId: number, options: Omit<UseTaskAuditLogsOptions, 'projectId'> = {}) => {
  const getTaskAuditLogsByProjectId = async () => {
    const response = await ApiAuto.task.taskAuditLog.taskAuditLogControllerGetAllAuditLogs(
      options.search, // search
      options.from, // from
      options.to, // to
      options.page || 1,
      options.limit || 20,
      undefined, // taskId
      undefined, // userId
      projectId, // projectId filter
      options.action && options.action.trim() !== '' ? options.action : undefined  // action - only send if not empty
    )
    return response.data
  }

  return useQuery({
    queryKey: [QUERY_KEY.TaskAuditLogs, 'project', projectId, options],
    queryFn: getTaskAuditLogsByProjectId,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
    enabled: !!projectId,
  })
}

// Hook for getting audit logs for a specific user
export const useTaskAuditLogsByUserId = (userId: number, options: Omit<UseTaskAuditLogsOptions, 'userId'> = {}) => {
  const getTaskAuditLogsByUserId = async () => {
    const response = await ApiAuto.task.taskAuditLog.taskAuditLogControllerGetAllAuditLogs(
      options.search, // search
      options.from, // from
      options.to, // to
      options.page || 1,
      options.limit || 20,
      undefined, // taskId
      userId, // userId filter
      undefined, // projectId
      options.action && options.action.trim() !== '' ? options.action : undefined  // action - only send if not empty
    )
    return response.data
  }

  return useQuery({
    queryKey: [QUERY_KEY.TaskAuditLogs, 'user', userId, options],
    queryFn: getTaskAuditLogsByUserId,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
    enabled: !!userId,
  })
}
