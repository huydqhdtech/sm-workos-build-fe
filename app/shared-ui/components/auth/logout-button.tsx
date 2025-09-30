'use client'

import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { LogOut } from 'lucide-react'
import { useAuth } from '@/store/hooks/useAuth'

export const LogoutButton = () => {
  const router = useRouter()
  const { signOut } = useAuth()

  const handleLogout = async () => {
    await signOut()
    router.push('/login')
    router.refresh()
  }

  return (
    <Button variant="ghost" size="icon" onClick={handleLogout} className="text-gray-500 hover:bg-gray-100 hover:text-gray-900">
      <LogOut className="h-5 w-5" />
    </Button>
  )
} 