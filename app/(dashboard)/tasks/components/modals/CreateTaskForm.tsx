"use client"
import useCreateTask from "../../hooks/mutations/useCreateTask"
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
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { CalendarIcon, Info, Loader2 } from "lucide-react"
import { format } from "date-fns"
import { cn } from "@/lib/utils"
import useCreateTaskFormResolver, { UpsertTaskFormData } from "../../hooks/useTaskFormResolver"
import useGetTaskTypes from "../../hooks/queries/useGetTaskTypes"
import useGetUsers from "../../hooks/iam/useGetUsers"
import useGetDepartments from "../../hooks/iam/useGetDepartments"
import { toast } from "@/hooks/use-toast"
import useGetProjects from "../../hooks/queries/useGetProjects"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import useGetWorkflowStatuses from "../../hooks/queries/useGetWorkflowStatuses"
import useGetCustomFieldWithTaskType from "../../hooks/queries/useGetCustomFieldWithTaskType"
import { CustomFieldDto } from "@/auto/task-service"
import CustomFieldInput from "../CustomFieldInput"
import { useMultipleCustomFieldValidation } from "../../hooks/useCustomFieldValidation"
import { vi } from "date-fns/locale"

interface CreateTaskFormProps {
  onSuccess: () => void
}

const FORM_LABEL = {
  TASK_NAME: "TASK NAME",
  DESCRIPTION: "DESCRIPTION",
  DEPARTMENT: "DEPARTMENT",
  SUBTASKS: "SUBTASKS",
  PROJECT: "PROJECT",
  TASK_TYPE: "TASK TYPE",
  WORKFLOW_STATUS: "WORKFLOW STATUS",
  ASSIGNEE: "ASSIGNEE",
  DUE_DATE: "DUE DATE",
  ADDITION_FIELDS: "ADDITIONAL FIELDS",
  DESCRIPTION_FIELDS: "DESCRIPTION FIELDS",
  CONTEXT_FIELDS: "CONTEXT FIELDS",
}

export default function CreateTaskForm({ onSuccess }: CreateTaskFormProps) {
  const form = useCreateTaskFormResolver()

  const { data: taskTypes, isPending: isFetchingTaskTypes } = useGetTaskTypes();
  const { data: users, isPending: isFetchingUsers } = useGetUsers();
  const { data: departments, isPending: isFetchingDepartments } = useGetDepartments();
  const { data: projects, isPending: isFetchingProjects } = useGetProjects();
  const { mutate: createTask, isPending: isCreating } = useCreateTask();

  const selectedTaskTypeId = form.watch("taskTypeId")
  const { data: workflowStatuses, isPending: isFetchingWorkflowStatuses } = useGetWorkflowStatuses(selectedTaskTypeId || 0)
  const { data: customFields } = useGetCustomFieldWithTaskType(selectedTaskTypeId || 0);

  const descriptionFields = customFields?.filter(field => field.group === 2);
  const contextFields = customFields?.filter(field => field.group === 3);

  const { validateAllFields, isValidating, getFieldValidation } = useMultipleCustomFieldValidation();

  const triggerFieldValidation = async (customFieldId: number, value: any) => {
    if (!value || value.toString().trim() === "") {
      return;
    }
    await validateAllFields([{
      customFieldId,
      fieldValue: value
    }]);
  };

  const onSubmit = async (data: UpsertTaskFormData) => {

    const allCustomFieldsData = customFields?.map(field => ({
      customFieldId: field.id!,
      fieldValue: form.getValues(`customField_${field.id}`) || ""
    })).filter(cf => cf.fieldValue && cf.fieldValue.toString().trim() !== "") || []

    if (allCustomFieldsData.length > 0) {
      console.log("🔍 Validating custom fields with values before task creation...", allCustomFieldsData);

      const isValid = await validateAllFields(allCustomFieldsData);

      if (!isValid) {
        toast({
          title: "Cannot Create Task",
          description: "All custom fields with values must pass validation before creating a task. Please fix the errors and try again.",
          duration: 6000,
          variant: "destructive",
        });

        const firstErrorField = document.querySelector('.text-red-600');
        if (firstErrorField) {
          firstErrorField.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }

        return;
      }

    }

    const validCustomFieldsData = allCustomFieldsData.filter(cf =>
      cf.fieldValue !== "" && cf.fieldValue !== false && cf.fieldValue !== null
    );

    const submitData = {
      ...data,
      description: data.description || "",
      reporterId: data.reporterId || 1,
      parentId: data.parentId ?? undefined,
      customFields: validCustomFieldsData
    }

    createTask(submitData, {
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

  const renderCustomField = (customField: CustomFieldDto) => {
    const fieldName = `customField_${customField.id}` as any;

    return (
      <CustomFieldInput
        key={customField.id}
        customField={customField}
        control={form.control}
        fieldName={fieldName}
        taskData={form.getValues()}
        users={users}
        projects={projects}
        departments={departments}
        isFetchingUsers={isFetchingUsers}
        isFetchingProjects={isFetchingProjects}
        isFetchingDepartments={isFetchingDepartments}
        enableRealTimeValidation={true}
        showValidationStatus={true}
        validationState={getFieldValidation(customField.id!)}
        onValueChange={triggerFieldValidation}
      />
    );
  };

  const handleCancel = () => {
    form.reset()
    onSuccess?.()
  }

  return (
    <div className="h-full">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="h-full">
          <div className="h-full grid grid-cols-6">
            {/* Main Content - Left Column */}
            <div className="col-span-4 p-6 overflow-y-auto space-y-6 border-r">
              {/* Task Title */}
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem className="flex-1">
                    <FormLabel className="text-sm uppercase">{FORM_LABEL.TASK_NAME}<span className="text-red-700"> *</span></FormLabel>
                    <p className="text-xs text-muted-foreground mb-2">Enter a clear and descriptive name for your task</p>
                    <FormControl>
                      <Input
                        placeholder="Enter task name ..."
                        className="text-lg"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Description */}
              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm uppercase">{FORM_LABEL.DESCRIPTION}</FormLabel>
                    <p className="text-xs text-muted-foreground mb-2">Provide detailed information about what needs to be accomplished</p>
                    <FormControl>
                      <Textarea
                        placeholder="Add a description..."
                        className="min-h-[120px] resize-none border-0 bg-muted/30 focus-visible:ring-1 focus-visible:ring-primary"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Department */}
              <FormField
                control={form.control}
                name="departmentId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm uppercase">{FORM_LABEL.DEPARTMENT}</FormLabel>
                    <p className="text-xs text-muted-foreground mb-2">Select the department responsible for this task</p>
                    <FormControl>
                      <Select
                        onValueChange={(value) => field.onChange(Number(value))}
                        value={field.value?.toString()}
                        disabled={isFetchingDepartments}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder={isFetchingDepartments ? "Loading departments..." : "Select Department"} />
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

              {/* Description Fields */}
              {descriptionFields && descriptionFields.length > 0 && (
                <div className="space-y-4">
                  <div>
                    <h3 className="text-sm font-medium">{FORM_LABEL.ADDITION_FIELDS}<span className="text-red-700"> *</span></h3>
                    <p className="text-xs text-muted-foreground">Configure additional properties for this task</p>
                  </div>
                  {descriptionFields.map((customField) => renderCustomField(customField))}
                </div>
              )}
            </div>

            {/* Sidebar - Right Column */}
            <div className="col-span-2 p-6 space-y-6 overflow-y-auto">
              {/* Project */}
              <FormField
                control={form.control}
                name="projectId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm uppercase">{FORM_LABEL.PROJECT}<span className="text-red-700">*</span></FormLabel>
                    <p className="text-xs text-muted-foreground mb-2">Associate this task with a specific project</p>
                    <FormControl>
                      <Select
                        onValueChange={(value) => field.onChange(Number(value))}
                        value={field.value?.toString()}
                        disabled={isFetchingProjects}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder={isFetchingProjects ? "Loading projects..." : "Select Project"} />
                        </SelectTrigger>
                        <SelectContent>
                          {projects?.map((project) => (
                            <SelectItem key={project.id} value={project.id.toString()}>
                              {project.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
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
                    <FormLabel className="text-sm uppercase">{FORM_LABEL.TASK_TYPE}<span className="text-red-700"> *</span></FormLabel>
                    <p className="text-xs text-muted-foreground mb-2">Choose the category that best describes this task</p>
                    <FormControl>
                      <Select
                        onValueChange={(value) => {
                          field.onChange(Number(value))
                          form.setValue("statusId", 0)
                        }}
                        value={field.value?.toString()}
                        disabled={isFetchingTaskTypes}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder={isFetchingTaskTypes ? "Loading task types..." : "Select Task Type"} />
                        </SelectTrigger>
                        <SelectContent>
                          {taskTypes?.map((type) => (
                            <SelectItem key={type.id} value={type.id!.toString()}>
                              {type.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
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
                    <FormLabel className="text-sm uppercase">{FORM_LABEL.WORKFLOW_STATUS}<span className="text-red-700"> *</span></FormLabel>
                    <p className="text-xs text-muted-foreground mb-2">Set the initial status for this task in the workflow</p>
                    <FormControl>
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <div>
                              <Select
                                onValueChange={(value) => field.onChange(Number(value))}
                                value={field.value?.toString()}
                                disabled={!selectedTaskTypeId || isFetchingWorkflowStatuses}
                              >
                                <SelectTrigger className={cn(
                                  "transition-colors",
                                  !selectedTaskTypeId && "cursor-not-allowed opacity-60 hover:bg-muted/50"
                                )}>
                                  <SelectValue placeholder={
                                    !selectedTaskTypeId
                                      ? "Select task type first"
                                      : isFetchingWorkflowStatuses
                                        ? "Loading..."
                                        : "Select Status"
                                  } />
                                  {!selectedTaskTypeId && (
                                    <Info className="ml-2 h-3 w-3 text-muted-foreground" />
                                  )}
                                </SelectTrigger>
                                <SelectContent>
                                  {workflowStatuses?.map((status) => (
                                    <SelectItem key={status.id} value={status.id.toString()}>
                                      {status.name}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>
                          </TooltipTrigger>
                          {!selectedTaskTypeId && (
                            <TooltipContent side="left" className="max-w-48">
                              <p className="text-sm">
                                Please select a <strong>Task Type</strong> first to load available workflow statuses.
                              </p>
                            </TooltipContent>
                          )}
                        </Tooltip>
                      </TooltipProvider>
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
                    <FormLabel className="text-sm uppercase">{FORM_LABEL.ASSIGNEE}</FormLabel>
                    <p className="text-xs text-muted-foreground mb-2">Assign this task to a team member</p>
                    <FormControl>
                      <Select
                        onValueChange={(value) => field.onChange(Number(value))}
                        value={field.value?.toString()}
                        disabled={isFetchingUsers}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder={isFetchingUsers ? "Loading users..." : "Select Assignee"} />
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

              {/* Due Date */}
              <FormField
                control={form.control}
                name="dueDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm uppercase">{FORM_LABEL.DUE_DATE}</FormLabel>
                    <p className="text-xs text-muted-foreground mb-2">Set a deadline for task completion (optional)</p>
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
                              <span>No due date</span>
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
                          initialFocus
                          locale={vi}
                        />
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Context Fields */}
              {contextFields && contextFields.length > 0 && (
                <div className="space-y-3">
                  <div>
                    <h3 className="text-sm font-medium">{FORM_LABEL.CONTEXT_FIELDS}<span className="text-red-700"> *</span></h3>
                    <p className="text-xs text-muted-foreground mb-2">Additional context information for this task</p>
                  </div>
                  {contextFields.map((customField) => renderCustomField(customField))}
                </div>
              )}
              {/* Action Buttons */}
              <div className="w-full">
                <div className="w-full flex justify-between gap-3">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleCancel}
                    disabled={isCreating || isValidating}
                    className="hover:bg-destructive/10 hover:text-destructive hover:border-destructive"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={isValidating}
                    className={cn(
                      "bg-green-600 hover:bg-green-700 text-white shadow-lg",
                      isValidating && "opacity-50 cursor-not-allowed"
                    )}
                  >
                    {isValidating ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Validating...
                      </>
                    ) : isCreating ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Creating...
                      </>
                    ) : (
                      "Add Task"
                    )}
                  </Button>
                </div>
                {Object.keys(form.formState.errors).length > 0 && (
                  <div className="mt-2 text-xs text-red-600">
                    Please fill in all required fields before creating a task.
                  </div>
                )}

              </div>
            </div>
          </div>
        </form>
      </Form>
    </div>
  )
}