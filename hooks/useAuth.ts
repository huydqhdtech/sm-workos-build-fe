import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/utils/supabase/client";
import { useAuthStore } from "../app/store/authStore";
import type { AuthChangeEvent, Session } from "@supabase/supabase-js";

export function useAuth() {
  const {
    user,
    session,
    profile,
    isLoading,
    isAuthenticated,
    profileLoading,
    smRewardsBalance,
    smRewardsLoading,
    roles,
    rolesLoading,
    setUser,
    setSession,
    setProfile,
    setLoading,
    setProfileLoading,
    setSmRewardsBalance,
    setSmRewardsLoading,
    setRoles,
    setRolesLoading,
    signOut: storeSignOut,
    initialize,
  } = useAuthStore();

  const router = useRouter();
  const supabase = createClient();

  // Load user profile and related data
  useEffect(() => {
    if (user && isAuthenticated) {
      const loadUserData = async () => {
        try {
          // Load profile
          setProfileLoading(true);
          const { data: profileData } = await supabase
            .from("profiles")
            .select("*")
            .eq("id", user.id)
            .single();

          if (profileData) {
            setProfile({
              id: profileData.id,
              username: profileData.username,
              full_name: profileData.full_name,
              avatar_url: profileData.avatar_url,
              email: profileData.email || user.email,
              department: profileData.department,
              role: profileData.role,
              phone: profileData.phone,
              status: profileData.status,
            });
          }

          // Load SM Rewards balance
          setSmRewardsLoading(true);
          const { data: rewardsData } = await supabase
            .from("sm_rewards")
            .select("balance")
            .eq("user_id", user.id)
            .single();

          setSmRewardsBalance(rewardsData?.balance || 0);

          // Load roles
          setRolesLoading(true);
          const { data: rolesData } = await supabase
            .from("user_roles")
            .select(
              `
              role_id,
              roles (
                id,
                name,
                permissions
              )
            `
            )
            .eq("user_id", user.id);

          const userRoles =
            rolesData?.map((ur) => ({
              id: ur.roles.id,
              name: ur.roles.name,
              permissions: ur.roles.permissions || [],
            })) || [];

          setRoles(userRoles);
        } catch (error) {
          console.error("Error loading user data:", error);
        } finally {
          setProfileLoading(false);
          setSmRewardsLoading(false);
          setRolesLoading(false);
        }
      };

      loadUserData();
    } else {
      setProfile(null);
      setSmRewardsBalance(0);
      setRoles([]);
    }
  }, [user, isAuthenticated]);

  // Initialize auth state
  useEffect(() => {
    let mounted = true;

    async function getInitialSession() {
      try {
        const {
          data: { session },
          error,
        } = await supabase.auth.getSession();

        if (mounted) {
          if (error) {
            console.error("Error getting session:", error);
            setLoading(false);
            return;
          }

          setSession(session);
          setLoading(false);
        }
      } catch (error) {
        console.error("Error in getInitialSession:", error);
        if (mounted) {
          setLoading(false);
        }
      }
    }

    getInitialSession();

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(
      async (event: AuthChangeEvent, session: Session | null) => {
        if (!mounted) return;

        console.log("Auth state changed:", event, session?.user?.id);

        setSession(session);
        setLoading(false);

        // Handle specific auth events
        switch (event) {
          case "SIGNED_IN":
            console.log("User signed in:", session?.user?.email);
            break;
          case "SIGNED_OUT":
            console.log("User signed out");
            storeSignOut();
            break;
          case "TOKEN_REFRESHED":
            console.log("Token refreshed");
            break;
          case "USER_UPDATED":
            console.log("User updated");
            break;
        }
      }
    );

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [supabase, setSession, setLoading, storeSignOut]);

  // Sign out function
  const signOut = async () => {
    try {
      setLoading(true);
      const { error } = await supabase.auth.signOut();

      if (error) {
        console.error("Error signing out:", error);
        throw error;
      }

      storeSignOut();
      router.push("/login");
    } catch (error) {
      console.error("Sign out error:", error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Sign in with email/password
  const signIn = async (email: string, password: string) => {
    try {
      setLoading(true);
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;

      return { data, error: null };
    } catch (error: any) {
      console.error("Sign in error:", error);
      return { data: null, error };
    } finally {
      setLoading(false);
    }
  };

  // Sign up with email/password
  const signUp = async (
    email: string,
    password: string,
    userData?: Record<string, any>
  ) => {
    try {
      setLoading(true);
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: userData,
        },
      });

      if (error) throw error;

      return { data, error: null };
    } catch (error: any) {
      console.error("Sign up error:", error);
      return { data: null, error };
    } finally {
      setLoading(false);
    }
  };

  return {
    // State
    user,
    session,
    profile,
    isLoading,
    isAuthenticated,
    profileLoading,
    smRewardsBalance,
    smRewardsLoading,
    roles,
    rolesLoading,

    // Actions
    signIn,
    signUp,
    signOut,

    // Utils
    supabase,
  };
}
