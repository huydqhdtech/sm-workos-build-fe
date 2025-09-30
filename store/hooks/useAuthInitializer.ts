"use client"

import { useEffect } from 'react'
import { createClient } from '@/app/shared-ui/lib/utils/supabase/client'

export function useAuthInitializer() {
  const supabase = createClient()

  useEffect(() => {
    // Initialize auth state
    const initializeAuth = async () => {
      try {
        // Get initial session
        const { data: { session }, error } = await supabase.auth.getSession()
        
        if (error) {
          console.error('Error getting session:', error)
        }

        // Set up auth state change listener
        const { data: { subscription } } = supabase.auth.onAuthStateChange(
          (event, session) => {
            console.log('Auth state changed:', event, session?.user?.email)
          }
        )

        return () => subscription.unsubscribe()
      } catch (error) {
        console.error('Error initializing auth:', error)
      }
    }

    initializeAuth()
  }, [supabase.auth])
}
