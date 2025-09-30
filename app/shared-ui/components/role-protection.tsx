"use client"

import { ReactNode } from 'react'
import { useAuth } from '@/store/hooks/useAuth'
import { useRoleAccess } from '@/store/hooks/useRoleAccess'
import { AlertTriangle, Shield, Loader2, Lock } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import Link from 'next/link'
import { SystemRole } from '@/app/shared-ui/lib/utils/supabase/roles'

interface RoleProtectionProps {
  children: ReactNode
  fallback?: ReactNode
  showLoading?: boolean
  
  // Role-based access
  requiredRoles?: SystemRole[]
  requireAllRoles?: boolean
  
  // Permission-based access
  requiredPermissions?: string[]
  requireAllPermissions?: boolean
  
  // Custom access function
  customAccessCheck?: () => boolean
  
  // Custom messages
  loadingMessage?: string
  notAuthenticatedMessage?: string
  accessDeniedMessage?: string
  accessDeniedTitle?: string
  
  // Custom actions
  onAccessDenied?: () => void
  redirectTo?: string
  showUserInfo?: boolean
}

export function RoleProtection({ 
  children, 
  fallback,
  showLoading = true,
  requiredRoles = [],
  requireAllRoles = false,
  requiredPermissions = [],
  requireAllPermissions = false,
  customAccessCheck,
  loadingMessage = "Verifying access...",
  notAuthenticatedMessage = "You must be logged in to access this page.",
  accessDeniedMessage = "You don't have the required permissions to access this page.",
  accessDeniedTitle = "Access Denied",
  onAccessDenied,
  redirectTo = "/",
  showUserInfo = true
}: RoleProtectionProps) {
  const { isAuthenticated, isLoading, user, profile } = useAuth()
  const { 
    hasRole, 
    hasAnyRole, 
    hasAllRoles, 
    hasPermission, 
    hasAnyPermission, 
    hasAllPermissions,
    rolesLoading 
  } = useRoleAccess()

  // Show loading state while checking authentication and roles
  if (showLoading && (isLoading || rolesLoading)) {
    return (
      <div className="flex h-screen bg-gray-50 items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-gray-600">{loadingMessage}</p>
        </div>
      </div>
    )
  }

  // Show access denied if not authenticated
  if (!isAuthenticated) {
    return fallback || (
      <div className="flex h-screen bg-gray-50 items-center justify-center">
        <Card className="w-full max-w-md mx-4">
          <CardContent className="p-6">
            <div className="text-center">
              <AlertTriangle className="h-16 w-16 text-red-500 mx-auto mb-4" />
              <h1 className="text-2xl font-bold text-gray-900 mb-2">Access Denied</h1>
              <p className="text-gray-600 mb-4">{notAuthenticatedMessage}</p>
              <Link href="/login">
                <Button className="bg-blue-600 hover:bg-blue-700">
                  Go to Login
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  // Check access based on different criteria
  let hasAccess = true
  let accessReason = ""

  // Custom access check (highest priority)
  if (customAccessCheck) {
    hasAccess = customAccessCheck()
    accessReason = "Custom access check failed"
  }
  // Role-based access
  else if (requiredRoles.length > 0) {
    if (requireAllRoles) {
      hasAccess = hasAllRoles(requiredRoles)
      accessReason = `Requires all roles: ${requiredRoles.join(', ')}`
    } else {
      hasAccess = hasAnyRole(requiredRoles)
      accessReason = `Requires any role: ${requiredRoles.join(', ')}`
    }
  }
  // Permission-based access
  else if (requiredPermissions.length > 0) {
    if (requireAllPermissions) {
      hasAccess = hasAllPermissions(requiredPermissions)
      accessReason = `Requires all permissions: ${requiredPermissions.join(', ')}`
    } else {
      hasAccess = hasAnyPermission(requiredPermissions)
      accessReason = `Requires any permission: ${requiredPermissions.join(', ')}`
    }
  }

  // Show access denied if access check fails
  if (!hasAccess) {
    // Call custom handler if provided
    if (onAccessDenied) {
      onAccessDenied()
    }

    return fallback || (
      <div className="flex h-screen bg-gray-50 items-center justify-center">
        <Card className="w-full max-w-md mx-4">
          <CardContent className="p-6">
            <div className="text-center">
              <Shield className="h-16 w-16 text-red-500 mx-auto mb-4" />
              <h1 className="text-2xl font-bold text-gray-900 mb-2">{accessDeniedTitle}</h1>
              <p className="text-gray-600 mb-4">{accessDeniedMessage}</p>
              
              {showUserInfo && (
                <div className="text-sm text-gray-500 mb-4 space-y-1">
                  <p>Current user: {profile?.username || user?.email}</p>
                  <p>Current roles: {profile?.role?.join(', ') || 'None'}</p>
                  {accessReason && (
                    <p className="text-xs text-red-500 mt-2">{accessReason}</p>
                  )}
                </div>
              )}
              
              <div className="space-y-2">
                <Link href={redirectTo}>
                  <Button variant="outline" className="w-full">
                    Go to Dashboard
                  </Button>
                </Link>
                <p className="text-xs text-gray-500">
                  Contact your system administrator if you believe this is an error.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  // User has access, render children
  return <>{children}</>
}

// Convenience components for common use cases

export function AdminOnly({ children, fallback }: { children: ReactNode; fallback?: ReactNode }) {
  return (
    <RoleProtection 
      requiredRoles={['admin']} 
      fallback={fallback}
      accessDeniedTitle="Admin Access Required"
      accessDeniedMessage="You need administrator privileges to access this page."
    >
      {children}
    </RoleProtection>
  )
}

export function ManagerOnly({ children, fallback }: { children: ReactNode; fallback?: ReactNode }) {
  return (
    <RoleProtection 
      requiredRoles={['manager', 'admin']} 
      fallback={fallback}
      accessDeniedTitle="Manager Access Required"
      accessDeniedMessage="You need manager or administrator privileges to access this page."
    >
      {children}
    </RoleProtection>
  )
}

export function HRManagerOnly({ children, fallback }: { children: ReactNode; fallback?: ReactNode }) {
  return (
    <RoleProtection 
      requiredRoles={['hr_manager', 'admin']} 
      fallback={fallback}
      accessDeniedTitle="HR Manager Access Required"
      accessDeniedMessage="You need HR manager or administrator privileges to access this page."
    >
      {children}
    </RoleProtection>
  )
}

export function ITAdminOnly({ children, fallback }: { children: ReactNode; fallback?: ReactNode }) {
  return (
    <RoleProtection 
      requiredRoles={['it_admin', 'admin']} 
      fallback={fallback}
      accessDeniedTitle="IT Admin Access Required"
      accessDeniedMessage="You need IT administrator privileges to access this page."
    >
      {children}
    </RoleProtection>
  )
}

export function FinanceManagerOnly({ children, fallback }: { children: ReactNode; fallback?: ReactNode }) {
  return (
    <RoleProtection 
      requiredRoles={['finance_manager', 'admin']} 
      fallback={fallback}
      accessDeniedTitle="Finance Manager Access Required"
      accessDeniedMessage="You need finance manager or administrator privileges to access this page."
    >
      {children}
    </RoleProtection>
  )
}

export function DepartmentHeadOnly({ children, fallback }: { children: ReactNode; fallback?: ReactNode }) {
  return (
    <RoleProtection 
      requiredRoles={['department_head', 'manager', 'admin']} 
      fallback={fallback}
      accessDeniedTitle="Department Head Access Required"
      accessDeniedMessage="You need department head, manager, or administrator privileges to access this page."
    >
      {children}
    </RoleProtection>
  )
}

export function AuthenticatedOnly({ children, fallback }: { children: ReactNode; fallback?: ReactNode }) {
  return (
    <RoleProtection 
      fallback={fallback}
      accessDeniedTitle="Authentication Required"
      accessDeniedMessage="You must be logged in to access this page."
    >
      {children}
    </RoleProtection>
  )
}

// Permission-based components

export function CanManageUsers({ children, fallback }: { children: ReactNode; fallback?: ReactNode }) {
  return (
    <RoleProtection 
      requiredPermissions={['user:read', 'user:write']} 
      fallback={fallback}
      accessDeniedTitle="User Management Access Required"
      accessDeniedMessage="You need user management permissions to access this page."
    >
      {children}
    </RoleProtection>
  )
}

export function CanManageRoles({ children, fallback }: { children: ReactNode; fallback?: ReactNode }) {
  return (
    <RoleProtection 
      requiredPermissions={['role:read', 'role:write']} 
      fallback={fallback}
      accessDeniedTitle="Role Management Access Required"
      accessDeniedMessage="You need role management permissions to access this page."
    >
      {children}
    </RoleProtection>
  )
}

export function CanViewReports({ children, fallback }: { children: ReactNode; fallback?: ReactNode }) {
  return (
    <RoleProtection 
      requiredPermissions={['reports:read']} 
      fallback={fallback}
      accessDeniedTitle="Report Access Required"
      accessDeniedMessage="You need report viewing permissions to access this page."
    >
      {children}
    </RoleProtection>
  )
}

export function CanManageReports({ children, fallback }: { children: ReactNode; fallback?: ReactNode }) {
  return (
    <RoleProtection 
      requiredPermissions={['reports:read', 'reports:write']} 
      fallback={fallback}
      accessDeniedTitle="Report Management Access Required"
      accessDeniedMessage="You need report management permissions to access this page."
    >
      {children}
    </RoleProtection>
  )
}

export function CanManageSystem({ children, fallback }: { children: ReactNode; fallback?: ReactNode }) {
  return (
    <RoleProtection 
      requiredPermissions={['system:admin']} 
      fallback={fallback}
      accessDeniedTitle="System Management Access Required"
      accessDeniedMessage="You need system management permissions to access this page."
    >
      {children}
    </RoleProtection>
  )
} 