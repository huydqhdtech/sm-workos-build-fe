"use client"

import React from "react"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Calendar } from "@/components/ui/calendar"
import { CalendarIcon } from "lucide-react"
import { format } from "date-fns"
import { cn } from "@/lib/utils"
import { CustomFieldDto } from "@/auto/task-service"

interface CustomFieldRendererProps {
  customField: CustomFieldDto
  value?: any
  onChange?: (value: any) => void
  isEditing?: boolean
  users?: Array<{ id: number; userName: string }>
  projects?: Array<{ id: number; name: string }>
  departments?: Array<{ id: number; name: string }>
  isFetchingUsers?: boolean
  isFetchingProjects?: boolean
  isFetchingDepartments?: boolean
  className?: string
  placeholder?: string
}

export default function CustomFieldRenderer({
  customField,
  value,
  onChange,
  isEditing = false,
  users,
  projects,
  departments,
  isFetchingUsers,
  isFetchingProjects,
  isFetchingDepartments,
  className,
  placeholder,
}: CustomFieldRendererProps) {
  const fieldPlaceholder = placeholder || `Enter ${customField.name}...`

  // Render value in view mode
  const renderViewValue = () => {
    if (!value && value !== false && value !== 0) {
      return <span className="text-sm text-muted-foreground">Not set</span>
    }

    switch (customField.dataType.baseType.toUpperCase()) {
      case 'TEXT':
      case 'EMAIL':
      case 'NUMBER':
      case 'TEXTAREA':
        return <span className="text-sm">{value}</span>

      case 'DATE':
        return (
          <span className="text-sm">
            {value ? format(new Date(value), "PPP") : "Not set"}
          </span>
        )

      case 'CHECKBOX':
        return (
          <div className="flex items-center space-x-2">
            <Checkbox checked={!!value} disabled />
            <span className="text-sm">{value ? "Yes" : "No"}</span>
          </div>
        )

      case 'USERS':
        const user = users?.find(u => u.id === value)
        return <span className="text-sm">{user?.userName || `User ${value}`}</span>

      case 'PROJECT':
        const project = projects?.find(p => p.id === value)
        return <span className="text-sm">{project?.name || `Project ${value}`}</span>

      case 'DEPARTMENT':
        const department = departments?.find(d => d.id === value)
        return <span className="text-sm">{department?.name || `Department ${value}`}</span>

      default:
        return <span className="text-sm">{value}</span>
    }
  }

  // Render input in edit mode
  const renderEditInput = () => {
    switch (customField.dataType.baseType.toUpperCase()) {
      case 'TEXT':
        return (
          <Input
            placeholder={fieldPlaceholder}
            value={value || ""}
            onChange={(e) => onChange?.(e.target.value)}
            className={className}
          />
        )

      case 'NUMBER':
        return (
          <Input
            type="number"
            placeholder={fieldPlaceholder}
            value={value || ""}
            onChange={(e) => onChange?.(e.target.value ? Number(e.target.value) : "")}
            className={className}
          />
        )

      case 'EMAIL':
        return (
          <Input
            type="email"
            placeholder={fieldPlaceholder}
            value={value || ""}
            onChange={(e) => onChange?.(e.target.value)}
            className={className}
          />
        )

      case 'DATE':
        return (
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className={cn(
                  "w-full pl-3 text-left font-normal",
                  !value && "text-muted-foreground",
                  className
                )}
              >
                {value ? (
                  format(new Date(value), "PPP")
                ) : (
                  <span>Select date</span>
                )}
                <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                mode="single"
                selected={value ? new Date(value) : undefined}
                onSelect={(date) => onChange?.(date?.toISOString())}
                initialFocus
              />
            </PopoverContent>
          </Popover>
        )

      case 'TEXTAREA':
        return (
          <Textarea
            placeholder={fieldPlaceholder}
            className={cn("min-h-[80px]", className)}
            value={value || ""}
            onChange={(e) => onChange?.(e.target.value)}
          />
        )

      case 'CHECKBOX':
        return (
          <div className="flex items-center space-x-2">
            <Checkbox
              checked={value || false}
              onCheckedChange={(checked) => onChange?.(checked)}
            />
            <span className="text-sm">{customField.name}</span>
          </div>
        )
      
      case 'USERS':
        return (
          <Select
            onValueChange={(val) => onChange?.(val === "unassigned" ? null : Number(val))}
            value={value?.toString() || "unassigned"}
            disabled={isFetchingUsers}
          >
            <SelectTrigger className={className}>
              <SelectValue placeholder={isFetchingUsers ? "Loading users..." : `Select ${customField.name}`} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="unassigned">No User Selected</SelectItem>
              {users?.map((user) => (
                <SelectItem key={user.id} value={user.id.toString()}>
                  {user.userName}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )

      case 'PROJECT':
        return (
          <Select
            onValueChange={(val) => onChange?.(val === "none" ? null : Number(val))}
            value={value?.toString() || "none"}
            disabled={isFetchingProjects}
          >
            <SelectTrigger className={className}>
              <SelectValue placeholder={isFetchingProjects ? "Loading projects..." : `Select ${customField.name}`} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="none">No Project Selected</SelectItem>
              {projects?.map((project) => (
                <SelectItem key={project.id} value={project.id.toString()}>
                  {project.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )
        
      case 'DEPARTMENT':
        return (
          <Select
            onValueChange={(val) => onChange?.(val === "none" ? null : Number(val))}
            value={value?.toString() || "none"}
            disabled={isFetchingDepartments}
          >
            <SelectTrigger className={className}>
              <SelectValue placeholder={isFetchingDepartments ? "Loading departments..." : `Select ${customField.name}`} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="none">No Department Selected</SelectItem>
              {departments?.map((dept) => (
                <SelectItem key={dept.id} value={dept.id.toString()}>
                  {dept.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )

      default:
        return (
          <Input
            placeholder={fieldPlaceholder}
            value={value || ""}
            onChange={(e) => onChange?.(e.target.value)}
            className={className}
          />
        )
    }
  }

  return isEditing ? renderEditInput() : renderViewValue()
}