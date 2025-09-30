"use client"

import type React from "react"
import { useEffect } from "react"
import { TeamsSidebar } from "./_sidebar"
import { useSidebar } from "../sidebar-provider"

export default function TeamsLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const { setSidebarContent } = useSidebar()

  useEffect(() => {
    setSidebarContent(<TeamsSidebar />)
    
    // Cleanup when component unmounts
    return () => {
      setSidebarContent(null)
    }
  }, [setSidebarContent])

  return <>{children}</>
}
