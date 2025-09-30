// src/auth/AuthProvider.tsx
'use client'
import { createContext, useContext, useEffect, useState } from 'react'
import { COOKIE_KEY } from '@/utils/cookies'
import { AuthDto, AuthWithoutTokenDto, BaseDisplayUserDto, ProductionDto } from '@/auto/iam-service'
import { ApiAuto } from '@/auto'
import { useRouter } from 'next/navigation'

type AuthContextType = {
  authCore: AuthCore | null;
  login: (authDto: AuthDto) => void;
  logout: () => void;
  firstAuth: () => Promise<void>;
}

export enum EPermissionResource {
  Department = 'department',
  Role = 'role',
  RolePermission = 'role_permission',
  User = 'user',
  UserDepartment = 'user_department'
}

export enum EPermissionAction {
  View = 'view',
  Create = 'create',
  Edit = 'edit',
  Delete = 'delete',
}

class AuthCore implements AuthWithoutTokenDto {
  user: BaseDisplayUserDto;
  permissions: string[];
  productions: ProductionDto[];

  constructor(data: AuthWithoutTokenDto) {
    this.user = data.user;
    this.permissions = data.permissions;
    this.productions = data.productions;
  }

  requestPermission(resource: EPermissionResource, action?: EPermissionAction): boolean {
    if (!action) return this.permissions.some((perm) => perm.startsWith(`${resource}:`));
    const permission = `${resource}:${action}`;
    return this.permissions.includes(permission);
  }
}


const AuthContext = createContext<AuthContextType | undefined>(undefined)

export default function AuthProvider({ children }: { children: React.ReactNode }) {
  const [authCore, setAuthCore] = useState<AuthCore | null>(null)
  const router = useRouter()

  useEffect(() => {
    firstAuth();
  }, [])

  const login = (authDto: AuthDto) => {
    const authTokenKey = process.env.NEXT_PUBLIC_AUTH_TOKEN_SAVE_KEY;
    if (authTokenKey) {
      localStorage.setItem(authTokenKey, authDto.token);
      document.cookie = `${COOKIE_KEY.AUTH_TOKEN}=${authDto.token}; path=/; max-age=31536000`;
      setAuthCore(new AuthCore(authDto));
      router.replace('/admin');
    } else {
      console.error('NEXT_PUBLIC_AUTH_TOKEN_SAVE_KEY is not defined');
    }
  }

  const logout = () => {
    const authTokenKey = process.env.NEXT_PUBLIC_AUTH_TOKEN_SAVE_KEY;
    if (authTokenKey) {
      localStorage.removeItem(authTokenKey);
    }
    document.cookie = `${COOKIE_KEY.AUTH_TOKEN}=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT`
    router.replace('/auth/sign-in')
  }

  const firstAuth = async () => {
    try {
      const authTokenKey = process.env.NEXT_PUBLIC_AUTH_TOKEN_SAVE_KEY;
      let authToken: string | null = null;
      if (authTokenKey) {
        authToken = localStorage.getItem(authTokenKey);
      }
      if (authToken) {
        const response = await ApiAuto.iam.auth.authControllerGetMe();
        if (!response.data) {
          logout();
        } else {
          setAuthCore(new AuthCore(response.data));
          ApiAuto.notificationSocket.connect();
        }
      }
    } catch (error) {
      console.log("Failed to fetch user data:", error)
      logout();
    }
  }

  return (
    <AuthContext.Provider value={{ authCore, login, logout, firstAuth }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
