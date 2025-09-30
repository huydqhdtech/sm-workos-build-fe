'use client'

import { useState, useEffect } from 'react'
import { useSearchParams } from 'next/navigation'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Clock, FolderOpen, User, FileText, Search, Loader2, Image } from 'lucide-react'
import TaskAuditLog from './components/TaskAuditLog'
import useGetProjects from '../hooks/queries/useGetProjects'
import useGetUsers from '../hooks/iam/useGetUsers'
import useGetAllTasks from '../hooks/iam/useGetAllTasks'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'

export default function AuditLogPage() {
  const searchParams = useSearchParams()
  const [activeTab, setActiveTab] = useState('all')
  const [projectId, setProjectId] = useState<number | undefined>()
  const [userId, setUserId] = useState<number | undefined>()
  const [taskId, setTaskId] = useState<number | undefined>()

  // Fetch data for dropdowns
  const { data: projects, isLoading: projectsLoading } = useGetProjects()
  const { data: users, isLoading: usersLoading } = useGetUsers()
  const { data: tasks, isLoading: tasksLoading } = useGetAllTasks()

  // Handle URL parameters
  useEffect(() => {
    const urlTaskId = searchParams.get('taskId')
    const urlProjectId = searchParams.get('projectId')
    const urlUserId = searchParams.get('userId')

    // Set values from URL
    if (urlTaskId) {
      setTaskId(Number(urlTaskId))
    }
    if (urlProjectId) {
      setProjectId(Number(urlProjectId))
    }
    if (urlUserId) {
      setUserId(Number(urlUserId))
    }

    // Determine active tab based on what's in URL (priority: task > user > project > all)
    if (urlTaskId) {
      setActiveTab('task')
    } else if (urlUserId) {
      setActiveTab('user')
    } else if (urlProjectId) {
      setActiveTab('project')
    } else {
      setActiveTab('all')
    }
  }, [searchParams])


  const clearFilters = () => {
    setProjectId(undefined)
    setUserId(undefined)
    setTaskId(undefined)
    setActiveTab('all')
    // Clear URL parameters
    const url = new URL(window.location.href)
    url.search = ''
    window.history.pushState({}, '', url.toString())
  }

  return (
    <div className="bg-gray-50 min-h-screen">
      <div className="p-6 max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Clock className="h-8 w-8 text-blue-600" />
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Task Audit History</h1>
              <p className="text-sm text-gray-500">Track all changes and activities in the task system</p>
            </div>
          </div>

          {(projectId || userId || taskId) && (
            <Button variant="outline" onClick={clearFilters}>
              Clear Filters
            </Button>
          )}
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-4 bg-white shadow-sm">
            <TabsTrigger value="all" className="flex items-center gap-2">
              <FileText className="h-4 w-4" />
              All
            </TabsTrigger>
            <TabsTrigger value="project" className="flex items-center gap-2">
              <FolderOpen className="h-4 w-4" />
              By Project
            </TabsTrigger>
            <TabsTrigger value="user" className="flex items-center gap-2">
              <User className="h-4 w-4" />
              By User
            </TabsTrigger>
            <TabsTrigger value="task" className="flex items-center gap-2">
              <FileText className="h-4 w-4" />
              By Task
            </TabsTrigger>
          </TabsList>

          <TabsContent value="all" className="mt-6">
            <div className="bg-white shadow-sm rounded-lg">
              <TaskAuditLog />
            </div>
          </TabsContent>

          <TabsContent value="project" className="mt-6">
            <div className="space-y-6">
              <div className="bg-white shadow-sm rounded-lg p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Search by Project</h3>
                <div className="flex gap-3">
                  <div className="flex-1">
                    <Label htmlFor="projectSelect" className="block text-sm font-medium text-gray-700 mb-2">Select Project</Label>
                    <Select
                      value={projectId?.toString() || ''}
                      onValueChange={(value) => {
                        const id = value ? Number(value) : undefined
                        setProjectId(id)
                        if (id) {
                          // Clear other parameters and set only projectId
                          const url = new URL(window.location.href)
                          url.searchParams.delete('taskId')
                          url.searchParams.delete('userId')
                          url.searchParams.set('projectId', id.toString())
                          window.history.pushState({}, '', url.toString())
                          // Ensure we stay on project tab
                          setActiveTab('project')
                        } else {
                          // If clearing selection, remove from URL
                          const url = new URL(window.location.href)
                          url.searchParams.delete('projectId')
                          window.history.pushState({}, '', url.toString())
                        }
                      }}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder={
                          projectsLoading ? (
                            <div className="flex items-center gap-2">
                              <Loader2 className="h-4 w-4 animate-spin" />
                              Loading projects...
                            </div>
                          ) : "Select a project..."
                        } />
                      </SelectTrigger>
                      <SelectContent>
                        {projects?.map((project) => (
                          <SelectItem key={project.id} value={project.id.toString()}>
                            <div className="flex items-center gap-2">
                              <FolderOpen className="h-4 w-4" />
                              {project.name || `Project #${project.id}`}
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  {projectId && (
                    <div className="flex items-end">
                      <Button
                        variant="outline"
                        onClick={() => {
                          setProjectId(undefined)
                          const url = new URL(window.location.href)
                          url.searchParams.delete('projectId')
                          window.history.pushState({}, '', url.toString())
                        }}
                      >
                        Clear
                      </Button>
                    </div>
                  )}
                </div>
              </div>

              {projectId && (
                <div className="bg-white shadow-sm rounded-lg">
                  <TaskAuditLog projectId={projectId} />
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="user" className="mt-6">
            <div className="space-y-6">
              <div className="bg-white shadow-sm rounded-lg p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Search by User</h3>
                <div className="flex gap-3">
                  <div className="flex-1">
                    <Label htmlFor="userSelect" className="block text-sm font-medium text-gray-700 mb-2">Select User</Label>
                    <Select
                      value={userId?.toString() || ''}
                      onValueChange={(value) => {
                        const id = value ? Number(value) : undefined
                        setUserId(id)
                        if (id) {
                          // Clear other parameters and set only userId
                          const url = new URL(window.location.href)
                          url.searchParams.delete('taskId')
                          url.searchParams.delete('projectId')
                          url.searchParams.set('userId', id.toString())
                          window.history.pushState({}, '', url.toString())
                          // Ensure we stay on user tab
                          setActiveTab('user')
                        } else {
                          // If clearing selection, remove from URL
                          const url = new URL(window.location.href)
                          url.searchParams.delete('userId')
                          window.history.pushState({}, '', url.toString())
                        }
                      }}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder={
                          usersLoading ? (
                            <div className="flex items-center gap-2">
                              <Loader2 className="h-4 w-4 animate-spin" />
                              Loading users...
                            </div>
                          ) : "Select a user..."
                        } />
                      </SelectTrigger>
                      <SelectContent>
                        {users?.map((user) => (
                          <SelectItem key={user.id} value={user.id.toString()}>
                            <div className="flex items-center gap-2">
                              <Avatar>
                                <AvatarImage src={user.avatar} alt={user.firstName + ' ' + user.lastName} />
                                <AvatarFallback className="text-xs">
                                  {user.firstName[0] + user.lastName[0]}
                                </AvatarFallback>
                              </Avatar>
                              {user.firstName + ' ' + user.lastName || `User #${user.id}`}
                              {user.email && (
                                <span className="text-xs text-gray-500">({user.email})</span>
                              )}
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  {userId && (
                    <div className="flex items-end">
                      <Button
                        variant="outline"
                        onClick={() => {
                          setUserId(undefined)
                          const url = new URL(window.location.href)
                          url.searchParams.delete('userId')
                          window.history.pushState({}, '', url.toString())
                        }}
                      >
                        Clear
                      </Button>
                    </div>
                  )}
                </div>
              </div>

              {userId && (
                <div className="bg-white shadow-sm rounded-lg">
                  <TaskAuditLog userId={userId} />
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="task" className="mt-6">
            <div className="space-y-6">
              <div className="bg-white shadow-sm rounded-lg p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Search by Task</h3>
                <div className="flex gap-3">
                  <div className="flex-1">
                    <Label htmlFor="taskSelect" className="block text-sm font-medium text-gray-700 mb-2">Select Task</Label>
                    <Select
                      value={taskId?.toString() || ''}
                      onValueChange={(value) => {
                        const id = value ? Number(value) : undefined
                        setTaskId(id)
                        if (id) {
                          // Clear other parameters and set only taskId
                          const url = new URL(window.location.href)
                          url.searchParams.delete('projectId')
                          url.searchParams.delete('userId')
                          url.searchParams.set('taskId', id.toString())
                          window.history.pushState({}, '', url.toString())
                          // Ensure we stay on task tab
                          setActiveTab('task')
                        } else {
                          // If clearing selection, remove from URL
                          const url = new URL(window.location.href)
                          url.searchParams.delete('taskId')
                          window.history.pushState({}, '', url.toString())
                        }
                      }}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder={
                          tasksLoading ? (
                            <div className="flex items-center gap-2">
                              <Loader2 className="h-4 w-4 animate-spin" />
                              Loading tasks...
                            </div>
                          ) : "Select a task..."
                        } />
                      </SelectTrigger>
                      <SelectContent>
                        {tasks?.map((task) => (
                          <SelectItem key={task.id} value={task.id.toString()}>
                            <div className="flex items-center gap-2">
                              <FileText className="h-4 w-4" />
                              <div className="flex flex-col">
                                <span className="font-medium">
                                  {task.name || `Task #${task.id}`}
                                </span>
                                {task.description && (
                                  <span className="text-xs text-gray-500 truncate max-w-[200px]">
                                    {task.description}
                                  </span>
                                )}
                              </div>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  {taskId && (
                    <div className="flex items-end">
                      <Button
                        variant="outline"
                        onClick={() => {
                          setTaskId(undefined)
                          const url = new URL(window.location.href)
                          url.searchParams.delete('taskId')
                          window.history.pushState({}, '', url.toString())
                        }}
                      >
                        Clear
                      </Button>
                    </div>
                  )}
                </div>
              </div>

              {taskId && (
                <div className="bg-white shadow-sm rounded-lg">
                  <TaskAuditLog taskId={taskId} />
                </div>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
