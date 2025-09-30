import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { User, Session } from "@supabase/supabase-js";

interface UserProfile {
  id: string;
  username?: string;
  full_name?: string;
  avatar_url?: string;
  email?: string;
  department?: string;
  role?: string;
  phone?: string;
  status?: string;
}

interface AuthState {
  user: User | null;
  session: Session | null;
  profile: UserProfile | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  profileLoading: boolean;
  smRewardsBalance: number;
  smRewardsLoading: boolean;
  roles: Array<{ id: string; name: string; permissions: string[] }>;
  rolesLoading: boolean;

  // Actions
  setUser: (user: User | null) => void;
  setSession: (session: Session | null) => void;
  setProfile: (profile: UserProfile | null) => void;
  setLoading: (loading: boolean) => void;
  setProfileLoading: (loading: boolean) => void;
  setSmRewardsBalance: (balance: number) => void;
  setSmRewardsLoading: (loading: boolean) => void;
  setRoles: (
    roles: Array<{ id: string; name: string; permissions: string[] }>
  ) => void;
  setRolesLoading: (loading: boolean) => void;
  signOut: () => void;
  initialize: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      session: null,
      profile: null,
      isLoading: true,
      isAuthenticated: false,
      profileLoading: false,
      smRewardsBalance: 0,
      smRewardsLoading: false,
      roles: [],
      rolesLoading: false,

      setUser: (user: User | null) => {
        set({
          user,
          isAuthenticated: !!user,
        });
      },

      setSession: (session: Session | null) => {
        set({
          session,
          user: session?.user || null,
          isAuthenticated: !!session?.user,
        });
      },

      setProfile: (profile: UserProfile | null) => {
        set({ profile });
      },

      setLoading: (isLoading: boolean) => {
        set({ isLoading });
      },

      setProfileLoading: (profileLoading: boolean) => {
        set({ profileLoading });
      },

      setSmRewardsBalance: (smRewardsBalance: number) => {
        set({ smRewardsBalance });
      },

      setSmRewardsLoading: (smRewardsLoading: boolean) => {
        set({ smRewardsLoading });
      },

      setRoles: (
        roles: Array<{ id: string; name: string; permissions: string[] }>
      ) => {
        set({ roles });
      },

      setRolesLoading: (rolesLoading: boolean) => {
        set({ rolesLoading });
      },

      signOut: () => {
        set({
          user: null,
          session: null,
          profile: null,
          isAuthenticated: false,
          isLoading: false,
          smRewardsBalance: 0,
          roles: [],
        });
      },

      initialize: () => {
        set({ isLoading: true });
      },
    }),
    {
      name: "auth-store",
      partialize: (state) => ({
        user: state.user,
        session: state.session,
        profile: state.profile,
        isAuthenticated: state.isAuthenticated,
        smRewardsBalance: state.smRewardsBalance,
      }),
    }
  )
);
