"use client"

import type React from "react"
import { useEffect } from "react"
import { AccountSidebar } from "./_sidebar"
import { useSidebar } from "../sidebar-provider"

export default function AccountLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const { setSidebarContent } = useSidebar()

  useEffect(() => {
    setSidebarContent(<AccountSidebar />)
    
    // Cleanup when component unmounts
    return () => {
      setSidebarContent(null)
    }
  }, [setSidebarContent])

  return <>{children}</>
}
