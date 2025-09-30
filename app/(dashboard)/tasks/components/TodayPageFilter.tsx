import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu"
import { Search, Filter, ChevronDown, List, AlertTriangle } from "lucide-react"

// components/TodayPageFilters.tsx
interface TodayFiltersProps {
  searchTerm: string
  onSearchChange: (term: string) => void
  selectedFilter: string
  onFilterChange: (filter: string) => void
}

const filterOptions = [
  {
    value: "all",
    label: "All Tasks",
    icon: List,
    description: "Show all tasks"
  },
  {
    value: "overdue",
    label: "Tasks overdue date",
    icon: AlertTriangle,
    description: "Show only overdue tasks"
  }
]

export function TodayFilters({
  searchTerm,
  onSearchChange,
  selectedFilter,
  onFilterChange
}: TodayFiltersProps) {
  const currentFilter = filterOptions.find(option => option.value === selectedFilter)
  const CurrentIcon = currentFilter?.icon || List

  return (
    <div className="bg-white rounded-b-lg border-gray-200 p-4 space-y-4">
      {/* Search Bar and Filter */}
      <div className="flex items-center gap-4">
        <div className="flex-1 max-w-md">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              placeholder="Search tasks by name, description, ID..."
              className="pl-10"
              value={searchTerm}
              onChange={(e) => onSearchChange(e.target.value)}
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-gray-500" />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="flex items-center gap-2 w-48">
                <CurrentIcon className="h-4 w-4" />
                {currentFilter?.label}
                <ChevronDown className="h-4 w-4 ml-auto" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              {filterOptions.map((option) => {
                const Icon = option.icon
                return (
                  <DropdownMenuItem
                    key={option.value}
                    onClick={() => onFilterChange(option.value)}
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
        </div>
      </div>
    </div>
  )
}