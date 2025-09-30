"use client"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Checkbox } from "@/components/ui/checkbox"
import { Plus, X } from "lucide-react"
import { toast } from "@/hooks/use-toast"
import { useEffect, useState } from "react"
import useCreateTask from "../../../hooks/mutations/useCreateTask"
import useGetDepartments from "../../../hooks/iam/useGetDepartments"
import { useTaskContext } from "../../../task.provider"
import { ProductionDto, TaskTypeDto } from "@/auto/task-service"
import { useGetUsers } from "@/app/admin/teams/users/hooks/useGetUsers"
import useGetSystemStatus from "../../../hooks/queries/useGetSystemStatus"
import useTaskFormResolver, { UpsertTaskFormData } from "../../../hooks/useTaskFormResolver"

interface CreateTaskFormProps {
  project?: ProductionDto
  taskType?: TaskTypeDto
  mode?: "project" | "taskType"
  onSuccess: () => void
  projects?: ProductionDto[]
  taskTypes?: TaskTypeDto[]
}

interface Subtask {
  id: number
  text: string
  completed: boolean
}

const INITIAL_SUBTASKS: Subtask[] = [
  { id: 1, text: "Nghiên cứu user insight", completed: false },
  { id: 2, text: "Nghiên cứu market insight", completed: false },
  { id: 3, text: "Nghiên cứu ngách sản phẩm để đánh giá theo các tiêu chí từng giai đoạn", completed: false }
]

export default function CreateTaskForm({
  project,
  taskType,
  mode,
  onSuccess,
  projects: propProjects,
  taskTypes: propTaskTypes
}: CreateTaskFormProps) {
  const form = useTaskFormResolver()

  const { data: departments, isPending: isFetchingDepartments } = useGetDepartments()
  const { mutate: createTask, isPending: isCreating } = useCreateTask()
  const { projects: contextProjects, taskTypes: contextTaskTypes } = useTaskContext();
  const { data: systemStatuses } = useGetSystemStatus()
  const { data: users } = useGetUsers();

  const availableProjects = propProjects || contextProjects
  const availableTaskTypes = propTaskTypes || contextTaskTypes

  const [subtasks, setSubtasks] = useState<Subtask[]>(INITIAL_SUBTASKS)

  // Set default values based on mode
  useEffect(() => {
    if (mode === "project" && project) {
      form.setValue("projectId", project.id)
    }
    if (mode === "taskType" && taskType) {
      form.setValue("taskTypeId", taskType.id!)
    }
  }, [mode, project, taskType, form])

  const onSubmit = (data: UpsertTaskFormData) => {
    createTask(data, {
      onSuccess: () => {
        toast({
          title: "Task created.",
          description: "Your task has been created successfully.",
          duration: 4000,
          variant: "default",
        })
        form.reset()
        onSuccess?.()
      },
      onError: (error) => {
        toast({
          title: "Error",
          description: error?.message || "Something went wrong. Please try again.",
          duration: 4000,
          variant: "destructive",
        })
      },
    })
  }

  const handleCancel = () => {
    form.reset()
    onSuccess?.()
  }

  const addSubtask = () => {
    const newSubtask: Subtask = {
      id: Date.now(),
      text: "",
      completed: false
    }
    setSubtasks([...subtasks, newSubtask])
  }

  const updateSubtask = (id: number, text: string) => {
    setSubtasks(subtasks.map(task =>
      task.id === id ? { ...task, text } : task
    ))
  }

  const toggleSubtask = (id: number) => {
    setSubtasks(subtasks.map(task =>
      task.id === id ? { ...task, completed: !task.completed } : task
    ))
  }

  const removeSubtask = (id: number) => {
    setSubtasks(subtasks.filter(task => task.id !== id))
  }

  const completedSubtasks = subtasks.filter(s => s.completed).length

  return (
    <div className="w-full h-full scrollbar-hide">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="grid grid-cols-7 gap-6 scrollbar-hide p-1">
          {/* Left Panel */}
          <div className="col-span-5">
            <div className="space-y-6">
              {/* Task Title */}
              <div className="flex items-center justify-between">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem className="flex-1">
                      <FormLabel className="text-sm text-gray-500">TASK NAME *</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Add task name..."
                          className="text-lg font-semibold"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="button" variant="ghost" size="sm" onClick={handleCancel}>
                  <X className="h-4 w-4" />
                </Button>
              </div>

              {/* Description */}
              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm text-gray-500">DESCRIPTION *</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Add a description..."
                        className="min-h-[100px]"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Custom Fields */}
              <div className="space-y-4">
                <h3 className="text-sm font-medium text-gray-500">CUSTOM FIELDS</h3>

                <div className="grid grid-cols-2 gap-4">
                  {/* Budget Amount */}
                  {/* <FormField
                    control={form.control}
                    name="budgetAmount"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Budget Amount</FormLabel>
                        <FormControl>
                          <Input placeholder="$5,000" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  /> */}

                  {/* Approver */}
                  {/* <FormField
                    control={form.control}
                    name="approverId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Approver</FormLabel>
                        <FormControl>
                          <Select
                            onValueChange={(value) => field.onChange(Number(value))}
                            value={field.value?.toString()}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Minh T." />
                            </SelectTrigger>
                            <SelectContent>
                              {users?.map((user) => (
                                <SelectItem key={user.id} value={user.id.toString()}>
                                  {user.userName}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  /> */}

                  {/* Department */}
                  <FormField
                    control={form.control}
                    name="departmentId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>DEPARTMENT *</FormLabel>
                        <FormControl>
                          <Select
                            onValueChange={(value) => field.onChange(Number(value))}
                            value={field.value?.toString()}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Engineering" />
                            </SelectTrigger>
                            <SelectContent>
                              {departments?.map((dept) => (
                                <SelectItem key={dept.id} value={dept.id.toString()}>
                                  {dept.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Complexity */}
                  {/* <FormField
                    control={form.control}
                    name="complexityId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Complexity</FormLabel>
                        <FormControl>
                          <Select
                            onValueChange={(value) => field.onChange(Number(value))}
                            value={field.value?.toString()}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Medium" />
                            </SelectTrigger>
                            <SelectContent>
                              {MOCK_COMPLEXITY.map((complexity) => (
                                <SelectItem key={complexity.id} value={complexity.id.toString()}>
                                  {complexity.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  /> */}
                </div>
              </div>

              {/* Subtasks */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-medium text-gray-500">SUBTASKS</h3>
                  <span className="text-sm text-gray-500">{completedSubtasks}/{subtasks.length}</span>
                </div>

                <div className="space-y-2">
                  {subtasks.map((subtask) => (
                    <div key={subtask.id} className="flex items-center space-x-2">
                      <Checkbox
                        checked={subtask.completed}
                        onCheckedChange={() => toggleSubtask(subtask.id)}
                      />
                      <Input
                        value={subtask.text}
                        onChange={(e) => updateSubtask(subtask.id, e.target.value)}
                        className="flex-1 border-none p-0 focus-visible:ring-0"
                        placeholder="Add subtask..."
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => removeSubtask(subtask.id)}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}

                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={addSubtask}
                  >
                    <Plus className="h-4 w-4 mr-1" />
                    Add subtask
                  </Button>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end gap-3 pt-4">
                <Button type="button" variant="outline" onClick={handleCancel} disabled={isCreating}>
                  Cancel
                </Button>
                <Button type="submit" disabled={isCreating}>
                  {isCreating ? "Creating..." : "Add Task"}
                </Button>
              </div>
            </div>
          </div>

          {/* Right Sidebar */}
          <div className="col-span-2 px-4 space-y-3">
            {/* Project */}
            <FormField
              control={form.control}
              name="projectId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm uppercase text-gray-500">PROJECT *</FormLabel>
                  <FormControl>
                    {mode === "project" ? (
                      <div className="w-full px-3 py-2 text-sm border rounded-md bg-gray-50">
                        {project?.name || "Unknown Project"}
                      </div>
                    ) : (
                      <Select
                        onValueChange={(value) => field.onChange(Number(value))}
                        value={field.value?.toString()}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select Project" />
                        </SelectTrigger>
                        <SelectContent>
                          {availableProjects?.map((proj) => (
                            <SelectItem key={proj.id} value={proj.id.toString()}>
                              {proj.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Task Type */}
            <FormField
              control={form.control}
              name="taskTypeId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm uppercase text-gray-500">TASK TYPE *</FormLabel>
                  <FormControl>
                    {mode === "taskType" ? (
                      <div className="w-full px-3 py-2 text-sm border rounded-md bg-gray-50">
                        {taskType?.name || "Unknown Task Type"}
                      </div>
                    ) : (
                      <Select
                        onValueChange={(value) => field.onChange(Number(value))}
                        value={field.value?.toString()}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select Task Type" />
                        </SelectTrigger>
                        <SelectContent>
                          {availableTaskTypes?.map((type) => (
                            <SelectItem key={type.id} value={type.id!.toString()}>
                              {type.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Workflow Status */}
            <FormField
              control={form.control}
              name="statusId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm uppercase text-gray-500">WORKFLOW STATUS *</FormLabel>
                  <FormControl>
                    <Select
                      onValueChange={(value) => field.onChange(Number(value))}
                      value={field.value?.toString()}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="In Progress" />
                      </SelectTrigger>
                      <SelectContent>
                        {systemStatuses?.map((status) => (
                          <SelectItem key={status.id} value={status.id.toString()}>
                            {status.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Assignee */}
            <FormField
              control={form.control}
              name="assigneeId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm uppercase text-gray-500">ASSIGNEE</FormLabel>
                  <FormControl>
                    <Select
                      onValueChange={(value) => field.onChange(Number(value))}
                      value={field.value?.toString()}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Unassigned" />
                      </SelectTrigger>
                      <SelectContent>
                        {users?.map((user) => (
                          <SelectItem key={user.id} value={user.id.toString()}>
                            {user.userName}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Date */}
            {/* <FormField
              control={form.control}
              name="startDate"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm uppercase text-gray-500">DATE</FormLabel>
                  <Popover>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button
                          variant="outline"
                          className={cn(
                            "w-full pl-3 text-left font-normal",
                            !field.value && "text-muted-foreground"
                          )}
                        >
                          {field.value ? (
                            format(field.value, "PPP")
                          ) : (
                            <span>Pick a date</span>
                          )}
                          <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                        </Button>
                      </FormControl>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={field.value}
                        onSelect={field.onChange}
                        disabled={(date) =>
                          date < new Date("1900-01-01")
                        }
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                  <FormMessage />
                </FormItem>
              )}
            /> */}

            {/* Deadline */}
            {/* <FormField
              control={form.control}
              name="deadline"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm uppercase text-gray-500">DEADLINE</FormLabel>
                  <Popover>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button
                          variant="outline"
                          className={cn(
                            "w-full pl-3 text-left font-normal",
                            !field.value && "text-muted-foreground"
                          )}
                        >
                          {field.value ? (
                            format(field.value, "PPP")
                          ) : (
                            <span>No deadline</span>
                          )}
                          <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                        </Button>
                      </FormControl>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={field.value}
                        onSelect={field.onChange}
                        disabled={(date) =>
                          date < new Date("1900-01-01")
                        }
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                  <FormMessage />
                </FormItem>
              )}
            /> */}

            {/* Priority */}
            {/* <FormField
              control={form.control}
              name="priorityId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm uppercase text-gray-500">PRIORITY</FormLabel>
                  <FormControl>
                    <Select
                      onValueChange={(value) => field.onChange(Number(value))}
                      value={field.value?.toString()}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="P4" />
                      </SelectTrigger>
                      <SelectContent>
                        {MOCK_PRIORITIES.map((priority) => (
                          <SelectItem key={priority.id} value={priority.id.toString()}>
                            {priority.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            /> */}

            {/* Labels - Non-form field */}
            <div>
              <label className="text-sm text-gray-500 font-medium">LABELS</label>
              <Button variant="outline" className="w-full justify-start text-gray-500 mt-2">
                No labels
              </Button>
            </div>
            {/* Reminders*/}
            <div className="w-full">
              <label className="text-sm text-gray-500 font-medium">REMINDERS</label>
              <Button variant="outline" className="w-full justify-start text-gray-500 mt-2">
                No reminders
              </Button>
            </div>

            {/* Location */}
            <div>
              <label className="text-sm text-gray-500 font-medium">LOCATION</label>
              <Button variant="outline" className="w-full justify-start text-gray-500 mt-2">
                Add location
              </Button>
            </div>
          </div>
        </form >
      </Form >
    </div >
  )
}