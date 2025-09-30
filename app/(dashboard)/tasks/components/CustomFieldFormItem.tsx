"use client"

import React from "react"
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { CustomFieldDto } from "@/auto/task-service"
import CustomFieldRenderer from "./CustomFieldRenderer"
import { Control } from "react-hook-form"

interface CustomFieldFormItemProps {
  customField: CustomFieldDto
  control: Control<any>
  fieldName: string
  users?: Array<{ id: number; userName: string }>
  projects?: Array<{ id: number; name: string }>
  departments?: Array<{ id: number; name: string }>
  isFetchingUsers?: boolean
  isFetchingProjects?: boolean
  isFetchingDepartments?: boolean
  className?: string
}

export default function CustomFieldFormItem({
  customField,
  control,
  fieldName,
  users,
  projects,
  departments,
  isFetchingUsers,
  isFetchingProjects,
  isFetchingDepartments,
  className,
}: CustomFieldFormItemProps) {
  return (
    <FormField
      key={customField.id}
      control={control}
      name={fieldName}
      render={({ field }) => (
        <FormItem>
          <FormLabel className="text-sm">{customField.name.toUpperCase()}</FormLabel>
          <p className="text-xs text-muted-foreground mb-2">
            {`Enter value for ${customField.name}`}
          </p>
          <FormControl>
            <CustomFieldRenderer
              customField={customField}
              value={field.value}
              onChange={field.onChange}
              isEditing={true}
              users={users}
              projects={projects}
              departments={departments}
              isFetchingUsers={isFetchingUsers}
              isFetchingProjects={isFetchingProjects}
              isFetchingDepartments={isFetchingDepartments}
              className={className}
            />
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  )
}