"use client"

import React from "react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu"
import { ChevronDown, Eye, EyeOff, List } from "lucide-react"

export type DisplayMode = "all" | "with-subtasks" | "without-subtasks"

interface DisplayModeFilterProps {
  value: DisplayMode
  onChange: (mode: DisplayMode) => void
}

const displayModeOptions = [
  {
    value: "all" as DisplayMode,
    label: "All Tasks",
    icon: List,
    description: "Show all tasks"
  },
  {
    value: "with-subtasks" as DisplayMode,
    label: "Tasks with Subtasks",
    icon: Eye,
    description: "Show tasks and their subtasks"
  },
  {
    value: "without-subtasks" as DisplayMode,
    label: "Tasks without Subtasks",
    icon: EyeOff,
    description: "Show only tasks without subtasks"
  }
]

export function DisplayModeFilter({ value, onChange }: DisplayModeFilterProps) {
  const currentMode = displayModeOptions.find(option => option.value === value)
  const CurrentIcon = currentMode?.icon || List

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" className="flex items-center gap-2">
          <CurrentIcon className="h-4 w-4" />
          {currentMode?.label}
          <ChevronDown className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        {displayModeOptions.map((option) => {
          const Icon = option.icon
          return (
            <DropdownMenuItem
              key={option.value}
              onClick={() => onChange(option.value)}
              className="flex items-center gap-2 cursor-pointer"
            >
              <Icon className="h-4 w-4" />
              <div className="flex flex-col">
                <span className="font-medium">{option.label}</span>
                <span className="text-xs text-muted-foreground">{option.description}</span>
              </div>
            </DropdownMenuItem>
          )
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
