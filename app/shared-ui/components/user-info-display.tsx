"use client"

import { useAuth } from "@/store/hooks/useAuth"
import { useRoleAccess } from "@/store/hooks/useRoleAccess"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { User, Coins, Loader2, Shield } from "lucide-react"

interface UserInfoDisplayProps {
  showBalance?: boolean
  showAvatar?: boolean
  compact?: boolean
}

export function UserInfoDisplay({ 
  showBalance = true, 
  showAvatar = true, 
  compact = false 
}: UserInfoDisplayProps) {
  const { 
    user, 
    profile, 
    smRewardsBalance, 
    smRewardsLoading, 
    isAuthenticated, 
    isLoading 
  } = useAuth()
  
  const { 
    getUserRoles, 
    getPrimaryRole, 
    rolesLoading 
  } = useRoleAccess()

  if (isLoading) {
    return (
      <Card className={compact ? "p-2" : ""}>
        <CardContent className={compact ? "p-2" : "p-6"}>
          <div className="flex items-center gap-2">
            <Loader2 className="h-4 w-4 animate-spin" />
            <span className="text-sm text-gray-500">Loading user info...</span>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (!isAuthenticated) {
    return (
      <Card className={compact ? "p-2" : ""}>
        <CardContent className={compact ? "p-2" : "p-6"}>
          <div className="flex items-center gap-2 text-gray-500">
            <User className="h-4 w-4" />
            <span className="text-sm">Not authenticated</span>
          </div>
        </CardContent>
      </Card>
    )
  }

  const displayName = profile?.username || user?.email || "Unknown User"
  const initials = displayName
    .split(" ")
    .map((n: string) => n[0])
    .join("")
    .toUpperCase()

  return (
    <Card className={compact ? "p-2" : ""}>
      <CardHeader className={compact ? "p-2 pb-2" : "p-6 pb-4"}>
        <CardTitle className={compact ? "text-sm" : "text-lg"}>
          User Information
        </CardTitle>
        {!compact && (
          <CardDescription>
            Current user details and balance
          </CardDescription>
        )}
      </CardHeader>
      <CardContent className={compact ? "p-2 pt-0" : "p-6 pt-0"}>
        <div className="flex items-center gap-3">
          {showAvatar && (
            <Avatar className={compact ? "h-8 w-8" : "h-12 w-12"}>
              <AvatarImage src={profile?.avatar_url || ""} />
              <AvatarFallback className={compact ? "text-xs" : "text-sm"}>
                {initials}
              </AvatarFallback>
            </Avatar>
          )}
          
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className={`font-medium truncate ${compact ? "text-sm" : "text-base"}`}>
                {displayName}
              </span>
              <Badge variant="secondary" className={compact ? "text-xs" : "text-sm"}>
                {getPrimaryRole() || (profile?.username ? "User" : "Guest")}
              </Badge>
            </div>
            
            {user?.email && (
              <p className={`text-gray-500 truncate ${compact ? "text-xs" : "text-sm"}`}>
                {user.email}
              </p>
            )}
          </div>

          {showBalance && (
            <div className="flex items-center gap-1">
              <Coins className={`text-yellow-500 ${compact ? "h-3 w-3" : "h-4 w-4"}`} />
              <span className={`font-semibold ${compact ? "text-sm" : "text-base"}`}>
                {smRewardsLoading ? (
                  <Loader2 className={`animate-spin ${compact ? "h-3 w-3" : "h-4 w-4"}`} />
                ) : (
                  smRewardsBalance.toLocaleString()
                )}
              </span>
            </div>
          )}
        </div>

                {!compact && profile && (
          <div className="mt-4 pt-4 border-t">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-gray-500">Member since:</span>
                <p className="font-medium">
                  {profile.updated_at ? new Date(profile.updated_at).toLocaleDateString() : 'Unknown'}
                </p>
              </div>
              <div>
                <span className="text-gray-500">Status:</span>
                <p className="font-medium text-green-600">Active</p>
              </div>
            </div>
            
            {/* Roles Section */}
            {!rolesLoading && getUserRoles().length > 0 && (
              <div className="mt-4 pt-4 border-t">
                <div className="flex items-center gap-2 mb-2">
                  <Shield className="h-4 w-4 text-blue-500" />
                  <span className="text-sm font-medium text-gray-700">Roles</span>
                </div>
                <div className="flex flex-wrap gap-1">
                  {getUserRoles().map((role, index) => (
                    <Badge key={index} variant="outline" className="text-xs">
                      {role}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  )
} 