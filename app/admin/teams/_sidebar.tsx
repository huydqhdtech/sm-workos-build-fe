"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  Building2,
  Crown,
  Users,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { EPermissionResource, useAuth } from "@/app/auth/auth.provider"

export function TeamsSidebar() {
  const { authCore } = useAuth();

  const pathname = usePathname()

  const menuItems = [
    {
      href: "/workspace/teams/department",
      label: "Department",
      icon: Building2,
      permission: {
        resource: EPermissionResource.Department
      },
    },
    {
      href: "/workspace/teams/position",
      label: "Role",
      icon: Crown,
      permission: {
        resource: EPermissionResource.Role
      },
    },
    {
      href: "/workspace/teams/users",
      label: "Users",
      icon: Users,
      permission: {
        resource: EPermissionResource.User
      },
    },
  ]

  return (
    <>
      {/* Header */}
      <div className="flex items-center justify-between border-b border-gray-200 px-4 py-4 flex-shrink-0">
        <h2 className="text-lg font-medium">Teams Manager</h2>
      </div>

      {/* Scrollable Navigation */}
      <nav className="flex-1 overflow-y-auto px-2 py-2">
        <div className="space-y-1">
          {menuItems.filter(item => {
            const { resource } = item.permission;
            return authCore?.requestPermission(resource);
          }).map((item) => {
            const isActive = pathname === item.href
            const Icon = item.icon

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center w-full px-3 py-2 text-sm rounded-md font-medium transition-colors",
                  isActive
                    ? "bg-blue-100 text-blue-700"
                    : "text-gray-700 hover:bg-gray-100 hover:text-gray-900"
                )}
              >
                <Icon className={cn(
                  "h-4 w-4 mr-2",
                  isActive ? "text-blue-500" : "text-gray-500"
                )} />
                <span>{item.label}</span>
              </Link>
            )
          })}
        </div>
      </nav>
    </>
  )
}
