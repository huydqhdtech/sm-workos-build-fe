"use client"

import React, { createContext, useContext, useEffect, useState } from "react"
import { createPortal } from "react-dom"

interface SidebarContextType {
  setSidebarContent: (content: React.ReactNode) => void
}

const SidebarContext = createContext<SidebarContextType | null>(null)

export function SidebarProvider({ children }: { children: React.ReactNode }) {
  const [sidebarContent, setSidebarContent] = useState<React.ReactNode>(null)
  const [sidebarElement, setSidebarElement] = useState<HTMLElement | null>(null)

  useEffect(() => {
    const element = document.getElementById("secondary-sidebar")
    setSidebarElement(element)
  }, [])

  return (
    <SidebarContext.Provider value={{ setSidebarContent }}>
      {children}
      {sidebarElement && sidebarContent && createPortal(sidebarContent, sidebarElement)}
    </SidebarContext.Provider>
  )
}

export function useSidebar() {
  const context = useContext(SidebarContext)
  if (!context) {
    throw new Error("useSidebar must be used within a SidebarProvider")
  }
  return context
}
