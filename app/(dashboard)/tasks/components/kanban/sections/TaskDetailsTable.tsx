import React from "react"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Tag,
  AlertCircle,
  Building,
  Folder,
  Loader,
  User,
  CalendarIcon,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { TaskDto, UpsertTaskDto, DepartmentDto, WorkflowStatusDto, BaseDisplayUserDto, ProductionDto } from "@/auto/task-service"
import CustomFieldRenderer from "../../CustomFieldRenderer"
import { format } from "date-fns"
import { formatDateTime } from "@/utils/formatDateTime"
import { vi } from "date-fns/locale"

interface TaskDetailsTableProps {
  task: TaskDto
  isEditing: boolean
  formData: Partial<UpsertTaskDto>
  setFormData: (data: Partial<UpsertTaskDto>) => void
  users?: BaseDisplayUserDto[]
  departments?: DepartmentDto[]
  projects?: ProductionDto[]
  workflowStatuses?: WorkflowStatusDto[]
  isFetchingUsers: boolean
  isFetchingDepartments: boolean
  isFetchingProjects: boolean
  isFetchingWorkflowStatuses: boolean
}

const isOverdue = (date?: Date | string) => {
  if (!date) return false
  const dueDate = new Date(date)
  return dueDate < new Date()
}

export const TaskDetailsTable = ({
  task,
  isEditing,
  formData,
  setFormData,
  users,
  departments,
  projects,
  workflowStatuses,
  isFetchingUsers,
  isFetchingDepartments,
  isFetchingProjects,
  isFetchingWorkflowStatuses,
}: TaskDetailsTableProps) => {
  const curentAssigner = users?.find(u => u.id === task.assigneeId)
  const curentReporter = users?.find(u => u.id === task.reporterId)
  return (
    <div className="space-y-4">
      {/* Task Details Table */}
      <div className="overflow-hidden rounded-lg border">
        {/* Task Type */}
        <div className="grid grid-cols-3 border-b">
          <div className="bg-muted/30 p-3 text-sm font-medium">Task Type</div>
          <div className="col-span-2 p-3">
            <Badge variant="outline" className="px-2 py-1 rounded-full bg-blue-50 text-blue-700 border-blue-200 text-xs">
              <Tag className="w-2.5 h-2.5 mr-1.5" />
              {task.taskType?.name || "Unknown"}
            </Badge>
          </div>
        </div>

        {/* Status */}
        <div className="grid grid-cols-3 border-b">
          <div className="bg-muted/30 p-3 text-sm font-medium">Status</div>
          <div className="col-span-2 p-3">
            {isEditing ? (
              <Select
                value={formData.statusId?.toString() || ""}
                onValueChange={(value) => setFormData({
                  ...formData,
                  statusId: parseInt(value)
                })}
              >
                <SelectTrigger className="h-8 border-0 bg-muted/30 focus-visible:ring-1 focus-visible:ring-primary text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {isFetchingWorkflowStatuses ? (
                    <div className="flex items-center justify-center p-4">
                      <Loader className="h-5 w-5 animate-spin text-primary" />
                    </div>
                  ) : (
                    workflowStatuses?.map((status) => (
                      <SelectItem key={status.id} value={status.id.toString()}>
                        <div className="flex items-center">
                          <div
                            className="w-2.5 h-2.5 rounded-full mr-2"
                            style={{ backgroundColor: status.color || '#6b7280' }}
                          />
                          {status.name}
                        </div>
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            ) : (
              <Badge
                variant="secondary"
                className="px-2 py-1 rounded-full font-medium shadow-sm text-xs"
                style={{
                  backgroundColor: task.status?.color ? `${task.status.color}15` : undefined,
                  color: task.status?.color || undefined,
                  borderColor: task.status?.color ? `${task.status.color}30` : undefined
                }}
              >
                <div
                  className="w-1.5 h-1.5 rounded-full mr-1.5"
                  style={{ backgroundColor: task.status?.color || '#6b7280' }}
                />
                {task.status?.name || "No Status"}
              </Badge>
            )}
          </div>
        </div>

        {/* Assignee */}
        <div className="grid grid-cols-3 border-b">
          <div className="bg-muted/30 p-3 text-sm font-medium">Assignee</div>
          <div className="col-span-2 p-3">
            {isEditing ? (
              <Select
                value={formData.assigneeId?.toString() || "unassigned"}
                onValueChange={(value) => setFormData({
                  ...formData,
                  assigneeId: value === "unassigned" ? undefined : parseInt(value)
                })}
                disabled={isFetchingUsers}
              >
                <SelectTrigger className="h-8 border-0 bg-muted/30 focus-visible:ring-1 focus-visible:ring-primary text-xs">
                  <SelectValue placeholder={isFetchingUsers ? "Loading..." : "Select assignee"} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="unassigned">
                    <div className="flex items-center gap-2">
                      <Avatar className="h-5 w-5">
                        <AvatarFallback className="bg-muted text-xs">
                          ?
                        </AvatarFallback>
                      </Avatar>
                      Unassigned
                    </div>
                  </SelectItem>
                  {users?.map((user) => (
                    <SelectItem key={user.id} value={user.id.toString()}>
                      <div className="flex items-center gap-2">
                        <Avatar className="w-5 h-5" >
                          <AvatarImage src={user?.avatar} alt={`${user?.firstName} ${user?.lastName}`} />
                          <AvatarFallback className="text-[10px] font-medium bg-primary/10 text-primary">
                            {user?.firstName?.[0] ?? <User className="w-3 h-3" />}{user?.lastName?.[0]}
                          </AvatarFallback>
                        </Avatar>
                        {`${user.firstName || ''} ${user.lastName || ''}`.trim() || user.userName}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            ) : (
              <div className="flex items-center gap-2">
                <Avatar className="w-5 h-5" >
                  <AvatarImage src={curentAssigner?.avatar} alt={`${curentAssigner?.firstName} ${curentAssigner?.lastName}`} />
                  <AvatarFallback className="text-[10px] font-medium bg-primary/10 text-primary">
                    {curentAssigner?.firstName?.[0] ?? <User className="w-3 h-3" />}{curentAssigner?.lastName?.[0]}
                  </AvatarFallback>
                </Avatar>
                <span className="text-sm">
                  {task.assigneeId ? (
                    users?.find(f => f.id === task.assigneeId) ?
                      `${users.find(f => f.id === task.assigneeId)?.firstName || ''} ${users.find(f => f.id === task.assigneeId)?.lastName || ''}`.trim() || `User ${task.assigneeId}` :
                      `User ${task.assigneeId}`
                  ) : "Unassigned"}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Reporter */}
        <div className="grid grid-cols-3 border-b">
          <div className="bg-muted/30 p-3 text-sm font-medium">Reporter</div>
          <div className="col-span-2 p-3">
            {isEditing ? (
              <Select
                value={formData.reporterId?.toString() || "unassigned"}
                onValueChange={(value) => setFormData({
                  ...formData,
                  reporterId: value === "unassigned" ? undefined : parseInt(value)
                })}
                disabled={isFetchingUsers}
              >
                <SelectTrigger className="h-8 border-0 bg-muted/30 focus-visible:ring-1 focus-visible:ring-primary text-xs">
                  <SelectValue placeholder={isFetchingUsers ? "Loading..." : "Select reporter"} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="unassigned">
                    <div className="flex items-center gap-2">
                      <Avatar className="h-5 w-5">
                        <AvatarFallback className="text-xs">
                          ?
                        </AvatarFallback>
                      </Avatar>
                      No Reporter
                    </div>
                  </SelectItem>
                  {users?.map((user) => (
                    <SelectItem key={user.id} value={user.id.toString()}>
                      <div className="flex items-center gap-2">
                        <Avatar className="h-5 w-5">
                          <AvatarImage src={user?.avatar} alt={`${user?.firstName} ${user?.lastName}`} />
                          <AvatarFallback className="text-xs">
                            {user.firstName?.charAt(0) || user.userName?.charAt(0) || "U"}
                          </AvatarFallback>
                        </Avatar>
                        {`${user.firstName || ''} ${user.lastName || ''}`.trim() || user.userName}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            ) : (
              <div className="flex items-center gap-2">
                <Avatar className="w-5 h-5" >
                  <AvatarImage src={curentReporter?.avatar} alt={`${curentReporter?.firstName} ${curentReporter?.lastName}`} />
                  <AvatarFallback className="text-[10px] font-medium bg-primary/10 text-primary">
                    {curentReporter?.firstName?.[0] ?? <User className="w-3 h-3" />}{curentReporter?.lastName?.[0]}
                  </AvatarFallback>
                </Avatar>
                <span className="text-sm">
                  {users?.find(f => f.id === task.reporterId) ?
                    `${users.find(f => f.id === task.reporterId)?.firstName || ''} ${users.find(f => f.id === task.reporterId)?.lastName || ''}`.trim() || `User ${task.reporterId}` :
                    `User ${task.reporterId}`
                  }
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Start Date */}
        <div className="grid grid-cols-3 border-b">
          <div className="bg-muted/30 p-3 text-sm font-medium">Start date</div>
          <div className="col-span-2 p-3">
            <span className="text-sm">
              {task.createdAt ? formatDateTime(task.createdAt) : "Not set"}
            </span>
          </div>
        </div>

        {/* Due Date */}
        <div className="grid grid-cols-3 border-b">
          <div className="bg-muted/30 p-3 text-sm font-medium">Due date</div>
          <div className="col-span-2 p-3">
            {isEditing ? (
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "h-8 w-full justify-start text-left font-normal border-0 bg-muted/30 focus-visible:ring-1 focus-visible:ring-primary text-xs",
                      !formData.dueDate && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-3 w-3" />
                    {formData.dueDate ? (
                      format(new Date(formData.dueDate), "PPP")
                    ) : (
                      <span>Pick a date</span>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={formData.dueDate ? new Date(formData.dueDate) : undefined}
                    onSelect={(date) => setFormData({
                      ...formData,
                      dueDate: date
                    })}
                    initialFocus
                    locale={vi}
                  />
                </PopoverContent>
              </Popover>
            ) : (
              <div className={cn(
                "flex items-center gap-2",
                isOverdue(task.dueDate) && "text-red-600"
              )}>
                <span className="text-sm">
                  {task.dueDate ? formatDateTime(task.dueDate) : "Not set"}
                </span>
                {isOverdue(task.dueDate) && (
                  <AlertCircle className="h-4 w-4 text-red-500" />
                )}
              </div>
            )}
          </div>
        </div>

        {/* Project */}
        <div className="grid grid-cols-3 border-b">
          <div className="bg-muted/30 p-3 text-sm font-medium">Project</div>
          <div className="col-span-2 p-3">
            {isEditing ? (
              <Select
                value={formData.projectId?.toString() || "none"}
                onValueChange={(value) => setFormData({
                  ...formData,
                  projectId: value === "none" ? undefined : parseInt(value)
                })}
                disabled={isFetchingProjects}
              >
                <SelectTrigger className="h-8 border-0 bg-muted/30 focus-visible:ring-1 focus-visible:ring-primary text-xs">
                  <SelectValue placeholder={isFetchingProjects ? "Loading..." : "Select project"} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">
                    <div className="flex items-center gap-2">
                      <Folder className="h-4 w-4 text-muted-foreground" />
                      No Project
                    </div>
                  </SelectItem>
                  {projects?.map((project) => (
                    <SelectItem key={project.id} value={project.id.toString()}>
                      <div className="flex items-center gap-2">
                        <Folder className="h-4 w-4 text-muted-foreground" />
                        {project.name}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            ) : (
              <div className="flex items-center gap-2">
                <Folder className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">
                  {projects?.find(f => f.id === task.projectId)?.name || `Project #${task.projectId}`}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Department */}
        {(task.departmentId || isEditing) && (
          <div className="grid grid-cols-3 border-b">
            <div className="bg-muted/30 p-3 text-sm font-medium">Department</div>
            <div className="col-span-2 p-3">
              {isEditing ? (
                <Select
                  value={formData.departmentId?.toString() || "none"}
                  onValueChange={(value) => setFormData({
                    ...formData,
                    departmentId: value === "none" ? undefined : parseInt(value)
                  })}
                  disabled={isFetchingDepartments}
                >
                  <SelectTrigger className="h-8 border-0 bg-muted/30 focus-visible:ring-1 focus-visible:ring-primary text-xs">
                    <SelectValue placeholder={isFetchingDepartments ? "Loading..." : "Select department"} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">
                      <div className="flex items-center gap-2">
                        <Building className="h-4 w-4 text-muted-foreground" />
                        No Department
                      </div>
                    </SelectItem>
                    {departments?.map((dept) => (
                      <SelectItem key={dept.id} value={dept.id.toString()}>
                        <div className="flex items-center gap-2">
                          <Building className="h-4 w-4 text-muted-foreground" />
                          {dept.name}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              ) : (
                <div className="flex items-center gap-2">
                  <Building className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">
                    {departments?.find(f => f.id === task.departmentId)?.name || `Department #${task.departmentId}`}
                  </span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Created Date */}
        <div className="grid grid-cols-3 border-b">
          <div className="bg-muted/30 p-3 text-sm font-medium">Created</div>
          <div className="col-span-2 p-3">
            <span className="text-sm">{formatDateTime(task.createdAt)}</span>
          </div>
        </div>

        {/* Updated Date */}
        <div className="grid grid-cols-3">
          <div className="bg-muted/30 p-3 text-sm font-medium">Updated</div>
          <div className="p-3">
            <span className="text-sm">{formatDateTime(task.updatedAt)}</span>
          </div>
        </div>
      </div>

      {/* Custom Fields */}
      {task.customFields && task.customFields.length > 0 && (
        <div className="overflow-hidden rounded-lg border">
          <div className="bg-muted/30 p-3 text-sm font-medium border-b">Custom Fields</div>
          <div className="p-3">
            <div className="space-y-2">
              {task.customFields.map((field) => (
                <div key={field.id} className="grid grid-cols-2 border-b">
                  <div className="bg-muted/30 p-3 text-sm font-medium">{field.customField?.name}</div>
                  <div className="p-3">
                    <CustomFieldRenderer
                      customField={field.customField!}
                      value={field.fieldValue}
                      onChange={(value) => {
                        // TODO: Implement field update logic
                        console.log(`Update field ${field.id} to:`, value)
                      }}
                      isEditing={isEditing}
                      users={users}
                      projects={projects}
                      departments={departments}
                      isFetchingUsers={isFetchingUsers}
                      isFetchingProjects={isFetchingProjects}
                      isFetchingDepartments={isFetchingDepartments}
                      className="h-8 border-0 bg-muted/30 focus-visible:ring-1 focus-visible:ring-primary text-xs"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
