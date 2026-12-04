"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { User } from "@supabase/supabase-js";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export interface UserProfile {
  fullName: string;
  firstName: string;
  role: string;
  initials: string;
  isAuthenticated: boolean;
}

export interface AuthActionResult {
  error: string | null;
  message?: string;
  requiresEmailConfirmation?: boolean;
}

interface Ctx {
  profile: UserProfile;
  isLoading: boolean;
  signInModalOpen: boolean;
  setSignInModalOpen: (open: boolean) => void;
  signIn: (email: string, password: string) => Promise<AuthActionResult>;
  signUp: (email: string, password: string, fullName: string) => Promise<AuthActionResult>;
  signOut: () => Promise<AuthActionResult>;
  updateProfile: (fullName: string, role?: string) => Promise<AuthActionResult>;
}

const GUEST_PROFILE: UserProfile = {
  fullName: "Guest Workspace",
  firstName: "Guest",
  role: "Public Preview",
  initials: "G",
  isAuthenticated: false,
};

function profileFromUser(user: User | null): UserProfile {
  if (!user) return GUEST_PROFILE;

  const metadata = user.user_metadata ?? {};
  const name = metadata.full_name || metadata.name || user.email?.split("@")[0] || "Analyst";
  const clean = String(name).trim() || "Analyst";
  const parts = clean.split(/\s+/).filter(Boolean);
  const initials =
    parts.length >= 2
      ? `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
      : clean.slice(0, 2).toUpperCase();

  return {
    fullName: clean,
    firstName: parts[0] || "Analyst",
    role: String(metadata.job_title || "Financial Analyst"),
    initials,
    isAuthenticated: true,
  };
}

const unavailableResult: AuthActionResult = {
  error: "Supabase is not configured. Sign-in is unavailable.",
};

const UserProfileContext = createContext<Ctx>({
  profile: GUEST_PROFILE,
  isLoading: true,
  signInModalOpen: false,
  setSignInModalOpen: () => {},
  signIn: async () => unavailableResult,
  signUp: async () => unavailableResult,
  signOut: async () => unavailableResult,
  updateProfile: async () => unavailableResult,
});

export function UserProfileProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<UserProfile>(GUEST_PROFILE);
  const [isLoading, setIsLoading] = useState(true);
  const [signInModalOpen, setSignInModalOpen] = useState(false);

  useEffect(() => {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setIsLoading(false);
      return;
    }

    let active = true;
    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (active) setProfile(profileFromUser(session?.user ?? null));
    });

    void supabase.auth
      .getUser()
      .then(({ data, error }) => {
        if (!active) return;
        if (error && error.name !== "AuthSessionMissingError") {
          console.error("Could not load the Supabase session.", error);
        }
        setProfile(profileFromUser(data.user ?? null));
      })
      .catch((error: unknown) => {
        if (!active) return;
        console.error("Could not load the Supabase session.", error);
        setProfile(GUEST_PROFILE);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
      authListener.subscription.unsubscribe();
    };
  }, []);

  const signIn = async (email: string, password: string): Promise<AuthActionResult> => {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return unavailableResult;
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      return { error: error?.message ?? null };
    } catch (error: unknown) {
      return {
        error: error instanceof Error ? error.message : "Could not sign in. Please try again.",
      };
    }
  };

  const signUp = async (
    email: string,
    password: string,
    fullName: string,
  ): Promise<AuthActionResult> => {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return unavailableResult;

    try {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: { full_name: fullName.trim(), job_title: "Financial Analyst" },
          emailRedirectTo: `${window.location.origin}/auth/callback`,
        },
      });

      if (error) return { error: error.message };
      return {
        error: null,
        requiresEmailConfirmation: !data.session,
        message: data.session
          ? "Your account is ready."
          : "Check your email to confirm your account, then sign in.",
      };
    } catch (error: unknown) {
      return {
        error: error instanceof Error ? error.message : "Could not create your account. Please try again.",
      };
    }
  };

  const signOut = async (): Promise<AuthActionResult> => {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return unavailableResult;
    try {
      const { error } = await supabase.auth.signOut();
      return { error: error?.message ?? null };
    } catch (error: unknown) {
      return {
        error: error instanceof Error ? error.message : "Could not sign out. Please try again.",
      };
    }
  };

  const updateProfile = async (
    fullName: string,
    role = "Financial Analyst",
  ): Promise<AuthActionResult> => {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return unavailableResult;

    try {
      const { data, error } = await supabase.auth.updateUser({
        data: { full_name: fullName.trim(), job_title: role.trim() || "Financial Analyst" },
      });
      if (error) return { error: error.message };
      setProfile(profileFromUser(data.user));
      return { error: null };
    } catch (error: unknown) {
      return {
        error: error instanceof Error ? error.message : "Could not update your profile. Please try again.",
      };
    }
  };

  return (
    <UserProfileContext.Provider
      value={{
        profile,
        isLoading,
        signInModalOpen,
        setSignInModalOpen,
        signIn,
        signUp,
        signOut,
        updateProfile,
      }}
    >
      {children}
    </UserProfileContext.Provider>
  );
}

export function useUserProfile() {
  return useContext(UserProfileContext);
}
