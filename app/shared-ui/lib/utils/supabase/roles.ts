import { createClient } from './client'
import { createAdminClient } from './admin'

export interface UserRole {
  id: string
  name: string
  description?: string
  permissions: string[]
  created_at: string
  updated_at: string
}

export interface UserProfileWithRoles {
  id: string
  updated_at: string | null
  username: string | null
  avatar_url: string | null
  sm_rewards_balance: number
  role: string[] // Array of role names
}

// Predefined roles for the application
export const SYSTEM_ROLES = {
  ADMIN: 'admin',
  MANAGER: 'manager',
  EMPLOYEE: 'employee',
  GUEST: 'guest',
  HR_MANAGER: 'hr_manager',
  IT_ADMIN: 'it_admin',
  FINANCE_MANAGER: 'finance_manager',
  DEPARTMENT_HEAD: 'department_head',
} as const

export type SystemRole = typeof SYSTEM_ROLES[keyof typeof SYSTEM_ROLES]

// Role permissions mapping
export const ROLE_PERMISSIONS = {
  [SYSTEM_ROLES.ADMIN]: [
    'user:read',
    'user:write',
    'user:delete',
    'role:read',
    'role:write',
    'role:delete',
    'system:admin',
    'reports:read',
    'reports:write',
    'settings:read',
    'settings:write'
  ],
  [SYSTEM_ROLES.MANAGER]: [
    'user:read',
    'user:write',
    'reports:read',
    'reports:write',
    'team:manage',
    'approvals:read',
    'approvals:write'
  ],
  [SYSTEM_ROLES.EMPLOYEE]: [
    'profile:read',
    'profile:write',
    'reports:read',
    'timekeeping:read',
    'timekeeping:write',
    'meetings:read',
    'meetings:write'
  ],
  [SYSTEM_ROLES.GUEST]: [
    'profile:read'
  ],
  [SYSTEM_ROLES.HR_MANAGER]: [
    'user:read',
    'user:write',
    'hr:admin',
    'reports:read',
    'reports:write',
    'approvals:read',
    'approvals:write'
  ],
  [SYSTEM_ROLES.IT_ADMIN]: [
    'user:read',
    'user:write',
    'system:admin',
    'it:admin',
    'reports:read'
  ],
  [SYSTEM_ROLES.FINANCE_MANAGER]: [
    'finance:read',
    'finance:write',
    'reports:read',
    'reports:write',
    'approvals:read',
    'approvals:write'
  ],
  [SYSTEM_ROLES.DEPARTMENT_HEAD]: [
    'user:read',
    'team:manage',
    'reports:read',
    'reports:write',
    'approvals:read',
    'approvals:write'
  ]
} as const

export const rolesService = {
  // Get current user's roles
  async getCurrentUserRoles(): Promise<string[]> {
    const supabase = createClient()
    
    try {
      const { data: { user }, error: authError } = await supabase.auth.getUser()
      
      if (authError || !user) {
        console.error('Authentication error:', authError)
        return []
      }

      return await this.getUserRolesById(user.id)
    } catch (error) {
      console.error('Error in getCurrentUserRoles:', error)
      return []
    }
  },

  // Get user roles by user ID (optimized for Redux)
  async getUserRolesById(userId: string): Promise<string[]> {
    const supabase = createClient()
    
    try {
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', userId)
        .single()

      if (profileError) {
        console.error('Error fetching user roles:', profileError)
        return []
      }

      return profile?.role || []
    } catch (error) {
      console.error('Error in getUserRolesById:', error)
      return []
    }
  },

  // Check if current user has a specific role
  async hasRole(role: SystemRole): Promise<boolean> {
    const userRoles = await this.getCurrentUserRoles()
    return userRoles.includes(role)
  },

  // Check if current user has any of the specified roles
  async hasAnyRole(roles: SystemRole[]): Promise<boolean> {
    const userRoles = await this.getCurrentUserRoles()
    return roles.some(role => userRoles.includes(role))
  },

  // Check if current user has all of the specified roles
  async hasAllRoles(roles: SystemRole[]): Promise<boolean> {
    const userRoles = await this.getCurrentUserRoles()
    return roles.every(role => userRoles.includes(role))
  },

  // Get current user's permissions based on their roles
  async getCurrentUserPermissions(): Promise<string[]> {
    const userRoles = await this.getCurrentUserRoles()
    const permissions = new Set<string>()

    userRoles.forEach(role => {
      const rolePermissions = ROLE_PERMISSIONS[role as SystemRole] || []
      rolePermissions.forEach(permission => permissions.add(permission))
    })

    return Array.from(permissions)
  },

  // Get user permissions by user ID (optimized for Redux)
  async getUserPermissionsById(userId: string): Promise<string[]> {
    const userRoles = await this.getUserRolesById(userId)
    const permissions = new Set<string>()

    userRoles.forEach(role => {
      const rolePermissions = ROLE_PERMISSIONS[role as SystemRole] || []
      rolePermissions.forEach(permission => permissions.add(permission))
    })

    return Array.from(permissions)
  },

  // Check if current user has a specific permission
  async hasPermission(permission: string): Promise<boolean> {
    const userPermissions = await this.getCurrentUserPermissions()
    return userPermissions.includes(permission)
  },

  // Check if current user has any of the specified permissions
  async hasAnyPermission(permissions: string[]): Promise<boolean> {
    const userPermissions = await this.getCurrentUserPermissions()
    return permissions.some(permission => userPermissions.includes(permission))
  },

  // Assign roles to a user (admin only)
  async assignRolesToUser(userId: string, roles: SystemRole[]): Promise<boolean> {
    const supabase = createClient()
    
    try {
      // Check if current user has admin permissions
      if (!(await this.hasPermission('role:write'))) {
        console.error('Insufficient permissions to assign roles')
        return false
      }

      const { error } = await supabase
        .from('profiles')
        .update({ 
          role: roles,
          updated_at: new Date().toISOString()
        })
        .eq('id', userId)

      if (error) {
        console.error('Error assigning roles to user:', error)
        return false
      }

      return true
    } catch (error) {
      console.error('Error in assignRolesToUser:', error)
      return false
    }
  },

  // Remove roles from a user (admin only)
  async removeRolesFromUser(userId: string, roles: SystemRole[]): Promise<boolean> {
    const supabase = createClient()
    
    try {
      // Check if current user has admin permissions
      if (!(await this.hasPermission('role:write'))) {
        console.error('Insufficient permissions to remove roles')
        return false
      }

      // Get current user roles
      const { data: profile, error: fetchError } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', userId)
        .single()

      if (fetchError) {
        console.error('Error fetching user roles:', fetchError)
        return false
      }

      const currentRoles = profile?.role || []
      const updatedRoles = currentRoles.filter((role: string) => !roles.includes(role as SystemRole))

      const { error: updateError } = await supabase
        .from('profiles')
        .update({ 
          role: updatedRoles,
          updated_at: new Date().toISOString()
        })
        .eq('id', userId)

      if (updateError) {
        console.error('Error removing roles from user:', updateError)
        return false
      }

      return true
    } catch (error) {
      console.error('Error in removeRolesFromUser:', error)
      return false
    }
  },

  // Get all users with their roles and emails (admin only) - includes email from auth.users
  async getAllUsersWithRolesAndEmails(): Promise<(UserProfileWithRoles & { email?: string })[]> {
    try {
      // Check if current user has admin permissions
      if (!(await this.hasPermission('user:read'))) {
        console.error('Insufficient permissions to view all users')
        return []
      }

      const response = await fetch('/api/admin/users/list', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      })

      const result = await response.json()

      if (!response.ok) {
        console.error('Error fetching users with emails:', result.error)
        return []
      }

      return result.users || []
    } catch (error) {
      console.error('Error in getAllUsersWithRolesAndEmails:', error)
      return []
    }
  },

  // Get all users with their roles (admin only)
  async getAllUsersWithRoles(): Promise<UserProfileWithRoles[]> {
    const supabase = createClient()
    
    try {
      // Check if current user has admin permissions
      if (!(await this.hasPermission('user:read'))) {
        console.error('Insufficient permissions to view all users')
        return []
      }

      const { data: profiles, error } = await supabase
        .from('profiles')
        .select('id, updated_at, username, avatar_url, sm_rewards_balance, role')
        .order('username', { ascending: true })

      if (error) {
        console.error('Error fetching users with roles:', error)
        return []
      }

      return profiles || []
    } catch (error) {
      console.error('Error in getAllUsersWithRoles:', error)
      return []
    }
  },

  // Get users by role (admin only)
  async getUsersByRole(role: SystemRole): Promise<UserProfileWithRoles[]> {
    const supabase = createClient()
    
    try {
      // Check if current user has admin permissions
      if (!(await this.hasPermission('user:read'))) {
        console.error('Insufficient permissions to view users by role')
        return []
      }

      const { data: profiles, error } = await supabase
        .from('profiles')
        .select('id, updated_at, username, avatar_url, sm_rewards_balance, role')
        .contains('role', [role])
        .order('username', { ascending: true })

      if (error) {
        console.error('Error fetching users by role:', error)
        return []
      }

      return profiles || []
    } catch (error) {
      console.error('Error in getUsersByRole:', error)
      return []
    }
  },

  // Get available system roles
  getAvailableRoles(): SystemRole[] {
    return Object.values(SYSTEM_ROLES)
  },

  // Get role permissions
  getRolePermissions(role: SystemRole): string[] {
    return [...(ROLE_PERMISSIONS[role] || [])]
  },

  // Get all role permissions mapping
  getAllRolePermissions(): Record<SystemRole, string[]> {
    const result: Record<SystemRole, string[]> = {} as Record<SystemRole, string[]>
    Object.entries(ROLE_PERMISSIONS).forEach(([role, permissions]) => {
      result[role as SystemRole] = [...permissions]
    })
    return result
  }
} 