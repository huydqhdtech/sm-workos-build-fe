"use client"

import { format } from "date-fns"
import { enUS } from "date-fns/locale"
import { Badge } from "@/components/ui/badge"
import { CircularProgress } from "./kanban/components/CircularProgress"
import { Button } from "@/components/ui/button"
import { X } from "lucide-react"

interface TodayHeaderProps {
  stats: {
    totalTasks: number
    overdueTasks: number
    overduePercentage: number
    hasActiveFilters: boolean
  }
  onClearFilters?: () => void
}

export function TodayHeader({ stats, onClearFilters }: TodayHeaderProps) {
  return (
    <div className="bg-white rounded-t-lg px-6 py-4">
      <div className="flex justify-between items-center">
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-gray-900">Today</h1>
          <div className="flex items-center gap-3 mt-1">
            <p className="text-sm text-gray-500">
              {format(new Date(), "EEEE, d MMMM", { locale: enUS })}
            </p>
            {stats.hasActiveFilters && (
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-600">
                  Showing {stats.totalTasks} tasks
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onClearFilters}
                  className="text-xs h-6 px-2"
                >
                  <X className="h-3 w-3 mr-1" />
                  Clear filters
                </Button>
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-4">
          {/* Total Tasks */}
          <div className="flex items-center gap-3 bg-muted/50 px-4 py-3 rounded-lg border">
            <div className="w-10 h-10 bg-background rounded-full flex items-center justify-center border">
              <span className="text-foreground font-semibold text-sm">{stats.totalTasks}</span>
            </div>
            <div>
              <p className="text-xs font-medium text-foreground">Total Tasks</p>
              <p className="text-xs text-muted-foreground">Today & Overdue</p>
            </div>
          </div>

          {/* Overdue Percentage */}
          <div className="flex items-center gap-3 bg-muted/30 px-4 py-3 rounded-lg border">
            <CircularProgress
              value={stats.overduePercentage}
              size={40}
              strokeWidth={3}
              className="text-red-500"
            />
            <div>
              <p className="text-xs font-medium text-foreground">Overdue</p>
              <p className="font-semibold text-red-600">{stats.overduePercentage}%</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
