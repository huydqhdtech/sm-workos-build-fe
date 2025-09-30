"use client"

import { format } from "date-fns"
import { enUS } from "date-fns/locale"
import { Badge } from "@/components/ui/badge"
import { CircularProgress } from "./kanban/components/CircularProgress"
import { Button } from "@/components/ui/button"
import { X } from "lucide-react"

interface TaskPageHeaderProps {
  title: string
  subtitle: string
  stats: {
    totalTasks: number
    primaryMetric: number
    primaryMetricLabel: string
    primaryMetricPercentage: number
    hasActiveFilters?: boolean
  }
  onClearFilters?: () => void
}

export function TaskPageHeader({ title, subtitle, stats, onClearFilters }: TaskPageHeaderProps) {
  return (
    <div className="bg-white rounded-t-lg px-6 py-4">
      <div className="flex justify-between items-center">
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-gray-900">{title}</h1>
          <div className="flex items-center gap-3 mt-1">
            <p className="text-sm text-gray-500">{subtitle}</p>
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
              <p className="text-xs text-muted-foreground">
                {stats.primaryMetric} {stats.primaryMetricLabel}
              </p>
            </div>
          </div>

          {/* Primary Metric Percentage */}
          <div className="flex items-center gap-3 bg-muted/30 px-4 py-3 rounded-lg border">
            <CircularProgress
              value={stats.primaryMetricPercentage}
              size={40}
              strokeWidth={3}
              className={stats.primaryMetricLabel.toLowerCase().includes('overdue') ? "text-red-500" : "text-blue-500"}
            />
            <div>
              <p className="text-xs font-medium text-foreground">{stats.primaryMetricLabel}</p>
              <p className={`font-semibold ${stats.primaryMetricLabel.toLowerCase().includes('overdue') ? "text-red-600" : "text-blue-600"}`}>
                {stats.primaryMetricPercentage}%
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
