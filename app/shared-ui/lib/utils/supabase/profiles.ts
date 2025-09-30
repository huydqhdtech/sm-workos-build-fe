import { createClient } from './client'
import { SystemRole } from './roles'

export interface UserProfile {
  id: string
  updated_at: string | null
  username: string | null
  avatar_url: string | null
  sm_rewards_balance: number
  role: string[] // Array of role names
}

export interface CreateUserData {
  email: string
  password: string
  username: string
  roles?: SystemRole[] // Optional array of roles
}

export const profilesService = {
  // Create a new user with authentication and profile
  async createUser(userData: CreateUserData): Promise<{ success: boolean; userId?: string; error?: string }> {
    try {
      const response = await fetch('/api/admin/users', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(userData),
      })

      const result = await response.json()

      if (!response.ok) {
        return { success: false, error: result.error || 'Failed to create user' }
      }

      return { success: true, userId: result.userId }
    } catch (error) {
      console.error('Error in createUser:', error)
      return { success: false, error: 'Failed to create user' }
    }
  },

  // Update user profile (admin only)
  async updateUserProfile(userId: string, updates: Partial<UserProfile>): Promise<boolean> {
    try {
      const response = await fetch('/api/admin/users', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId,
          username: updates.username,
          roles: updates.role
        }),
      })

      const result = await response.json()

      if (!response.ok) {
        console.error('Error updating user profile:', result.error)
        return false
      }

      return result.success
    } catch (error) {
      console.error('Error in updateUserProfile:', error)
      return false
    }
  },

  // Delete user (admin only)
  async deleteUser(userId: string): Promise<boolean> {
    try {
      const response = await fetch(`/api/admin/users?userId=${userId}`, {
        method: 'DELETE',
      })

      const result = await response.json()

      if (!response.ok) {
        console.error('Error deleting user:', result.error)
        return false
      }

      return result.success
    } catch (error) {
      console.error('Error in deleteUser:', error)
      return false
    }
  },

  // Fetch current user's profile and SM rewards balance
  async getCurrentUserProfile(): Promise<UserProfile | null> {
    const supabase = createClient()
    
    try {
      const { data: { user }, error: authError } = await supabase.auth.getUser()
      
      if (authError || !user) {
        console.error('Authentication error:', authError)
        return null
      }

      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('id, updated_at, username, avatar_url, sm_rewards_balance, role')
        .eq('id', user.id)
        .single()

      if (profileError) {
        console.error('Error fetching profile:', profileError)
        return null
      }

      return profile
    } catch (error) {
      console.error('Error in getCurrentUserProfile:', error)
      return null
    }
  },

  // Fetch SM rewards balance for current user
  async getSMRewardsBalance(): Promise<number> {
    const profile = await this.getCurrentUserProfile()
    return profile?.sm_rewards_balance || 0
  },

  // Fetch SM rewards balance by user ID (optimized for Redux)
  async getSMRewardsBalanceById(userId: string): Promise<number> {
    const profile = await this.getProfileById(userId)
    return profile?.sm_rewards_balance || 0
  },

  // Update SM rewards balance for current user
  async updateSMRewardsBalance(newBalance: number): Promise<boolean> {
    const supabase = createClient()
    
    try {
      const { data: { user }, error: authError } = await supabase.auth.getUser()
      
      if (authError || !user) {
        console.error('Authentication error:', authError)
        return false
      }

      const { error: updateError } = await supabase
        .from('profiles')
        .update({ 
          sm_rewards_balance: newBalance,
          updated_at: new Date().toISOString()
        })
        .eq('id', user.id)

      if (updateError) {
        console.error('Error updating SM rewards balance:', updateError)
        return false
      }

      return true
    } catch (error) {
      console.error('Error in updateSMRewardsBalance:', error)
      return false
    }
  },

  // Add SM rewards to current user's balance
  async addSMRewards(amount: number): Promise<boolean> {
    const currentBalance = await this.getSMRewardsBalance()
    const newBalance = currentBalance + amount
    return await this.updateSMRewardsBalance(newBalance)
  },

  // Deduct SM rewards from current user's balance
  async deductSMRewards(amount: number): Promise<boolean> {
    const supabase = createClient()
    
    try {
      const { data: { user }, error: authError } = await supabase.auth.getUser()
      
      if (authError || !user) {
        console.error('Authentication error:', authError)
        return false
      }

      // Use database function to bypass RLS
      const { data: result, error } = await supabase
        .rpc('deduct_sm_rewards_from_user', {
          p_user_id: user.id,
          p_amount: amount
        })

      if (error) {
        console.error('Error calling deduct_sm_rewards_from_user function:', error)
        return false
      }

      return result === true
    } catch (error) {
      console.error('Error in deductSMRewards:', error)
      return false
    }
  },

  // Get profile by user ID (for admin purposes)
  async getProfileById(userId: string): Promise<UserProfile | null> {
    const supabase = createClient()
    
    try {
      const { data: profile, error } = await supabase
        .from('profiles')
        .select('id, updated_at, username, avatar_url, sm_rewards_balance, role')
        .eq('id', userId)
        .single()

      if (error) {
        console.error('Error fetching profile by ID:', error)
        return null
      }

      return profile
    } catch (error) {
      console.error('Error in getProfileById:', error)
      return null
    }
  },

  // Get all profiles (for admin purposes)
  async getAllProfiles(): Promise<UserProfile[]> {
    const supabase = createClient()
    
    try {
      const { data: profiles, error } = await supabase
        .from('profiles')
        .select('id, updated_at, username, avatar_url, sm_rewards_balance, role')
        .order('updated_at', { ascending: false })

      if (error) {
        console.error('Error fetching all profiles:', error)
        return []
      }

      return profiles || []
    } catch (error) {
      console.error('Error in getAllProfiles:', error)
      return []
    }
  },

  // Get profiles for transferring points (excludes current user)
  async getProfilesForTransfer(): Promise<UserProfile[]> {
    const supabase = createClient()
    
    try {
      const { data: { user }, error: authError } = await supabase.auth.getUser()
      
      if (authError || !user) {
        console.error('Authentication error:', authError)
        return []
      }

      const { data: profiles, error } = await supabase
        .from('profiles')
        .select('id, updated_at, username, avatar_url, sm_rewards_balance, role')
        .neq('id', user.id) // Exclude current user
        .not('username', 'is', null) // Only include profiles with usernames
        .order('username', { ascending: true }) // Sort by username alphabetically

      if (error) {
        console.error('Error fetching profiles for transfer:', error)
        return []
      }

      return profiles || []
    } catch (error) {
      console.error('Error in getProfilesForTransfer:', error)
      return []
    }
  },

  // Add SM rewards to a specific user's balance (for transfers)
  async addSMRewardsToUser(userId: string, amount: number): Promise<boolean> {
    const supabase = createClient()
    
    try {
      // Use database function to bypass RLS
      const { data: result, error } = await supabase
        .rpc('add_sm_rewards_to_user', {
          p_user_id: userId,
          p_amount: amount
        })

      if (error) {
        console.error('Error calling add_sm_rewards_to_user function:', error)
        return false
      }

      return result === true
    } catch (error) {
      console.error('Error in addSMRewardsToUser:', error)
      return false
    }
  }
} 