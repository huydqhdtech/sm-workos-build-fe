"use client"

import { useRef } from "react"
import { useAuth } from "@/store/hooks/useAuth"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

export function DebugAuth() {
  const {
    user,
    isAuthenticated,
    isLoading,
    profile,
    profileLoading,
    roles,
    rolesLoading,
    smRewardsBalance,
    smRewardsLoading,
  } = useAuth()

  // Add a counter to track re-renders
  const renderCount = useRef(0)
  renderCount.current += 1

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle className="text-sm">Auth Debug Info</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2 text-xs">
        <div className="flex justify-between">
          <span>Authenticated:</span>
          <Badge variant={isAuthenticated ? "default" : "secondary"}>
            {isAuthenticated ? "Yes" : "No"}
          </Badge>
        </div>
        
        <div className="flex justify-between">
          <span>Loading:</span>
          <Badge variant={isLoading ? "default" : "secondary"}>
            {isLoading ? "Yes" : "No"}
          </Badge>
        </div>
        
        <div className="flex justify-between">
          <span>User ID:</span>
          <span className="font-mono">{user?.id || "None"}</span>
        </div>
        
        <div className="flex justify-between">
          <span>Profile Loading:</span>
          <Badge variant={profileLoading ? "default" : "secondary"}>
            {profileLoading ? "Yes" : "No"}
          </Badge>
        </div>
        
        <div className="flex justify-between">
          <span>Profile ID:</span>
          <span className="font-mono">{profile?.id || "None"}</span>
        </div>
        
        <div className="flex justify-between">
          <span>Roles Loading:</span>
          <Badge variant={rolesLoading ? "default" : "secondary"}>
            {rolesLoading ? "Yes" : "No"}
          </Badge>
        </div>
        
        <div className="flex justify-between">
          <span>Roles Count:</span>
          <span>{roles.length}</span>
        </div>
        
        <div className="flex justify-between">
          <span>SM Rewards Loading:</span>
          <Badge variant={smRewardsLoading ? "default" : "secondary"}>
            {smRewardsLoading ? "Yes" : "No"}
          </Badge>
        </div>
        
        <div className="flex justify-between">
          <span>SM Rewards Balance:</span>
          <span>{smRewardsBalance}</span>
        </div>
        
        <div className="flex justify-between">
          <span>Render Count:</span>
          <span>{renderCount.current}</span>
        </div>
      </CardContent>
    </Card>
  )
} 