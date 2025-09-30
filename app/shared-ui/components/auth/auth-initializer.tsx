"use client"

import { useAuthInitializer } from "@/store/hooks/useAuthInitializer"

/**
 * Client component that initializes authentication state.
 * This can be safely used in server components like the root layout.
 */
export function AuthInitializer() {
  useAuthInitializer()
  
  // This component doesn't render anything visible
  return null
} 