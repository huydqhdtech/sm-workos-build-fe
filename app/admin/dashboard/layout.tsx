"use client"

import type React from "react"
import { useEffect } from "react"
import { DashboardSidebar } from "./_sidebar"
import { useSidebar } from "../sidebar-provider"

export default function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const { setSidebarContent } = useSidebar()

  useEffect(() => {
    setSidebarContent(<DashboardSidebar />)
    
    // Cleanup when component unmounts
    return () => {
      setSidebarContent(null)
    }
  }, [setSidebarContent])

  return <>{children}</>
}
