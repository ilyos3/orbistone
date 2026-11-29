"use client";
import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export interface UserProfile {
  fullName: string;
  firstName: string;
  role: string;
  initials: string;
  isAuthenticated: boolean;
}

interface Ctx {
  profile: UserProfile;
  isLoading: boolean;
  signInModalOpen: boolean;
  setSignInModalOpen: (open: boolean) => void;
  signIn: (fullName: string, role?: string) => void;
  signOut: () => void;
  updateProfile: (fullName: string, role?: string) => void;
}

const KEY = "orbistone_user_profile_v2";

function makeProfile(name: string, role = "Analyst", isAuthenticated = true): UserProfile {
  const clean = name.trim() || "Analyst";
  const parts = clean.split(/\s+/).filter(Boolean);
  const firstName = parts[0] || "Analyst";
  const initials =
    parts.length >= 2
      ? `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
      : clean.slice(0, 2).toUpperCase();
  return {
    fullName: clean,
    firstName,
    role: role.trim() || "Financial Analyst",
    initials,
    isAuthenticated,
  };
}

const GUEST_PROFILE: UserProfile = {
  fullName: "Guest Workspace",
  firstName: "Guest",
  role: "Public Preview",
  initials: "G",
  isAuthenticated: false,
};

const UserProfileContext = createContext<Ctx>({
  profile: GUEST_PROFILE,
  isLoading: true,
  signInModalOpen: false,
  setSignInModalOpen: () => {},
  signIn: () => {},
  signOut: () => {},
  updateProfile: () => {},
});

export function UserProfileProvider({ children }: { children: React.ReactNode }) {
  const [profile, setProfile] = useState<UserProfile>(GUEST_PROFILE);
  const [isLoading, setIsLoading] = useState(true);
  const [signInModalOpen, setSignInModalOpen] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.fullName) {
          setProfile(makeProfile(parsed.fullName, parsed.role || "Financial Analyst", true));
        }
      }
    } catch {}

    const sb = createSupabaseBrowserClient();
    if (sb) {
      sb.auth
        .getUser()
        .then(({ data }) => {
          if (!data?.user) return;
          const m = data.user.user_metadata ?? {};
          const n = m.full_name || m.name || data.user.email?.split("@")[0] || "Analyst";
          setProfile(makeProfile(n, m.role || "Financial Analyst", true));
        })
        .finally(() => setIsLoading(false));
    } else {
      setIsLoading(false);
    }
  }, []);

  const signIn = (fullName: string, role = "Financial Analyst") => {
    const next = makeProfile(fullName, role, true);
    setProfile(next);
    setSignInModalOpen(false);
    try {
      window.localStorage.setItem(KEY, JSON.stringify({ fullName: next.fullName, role: next.role }));
    } catch {}
  };

  const signOut = () => {
    setProfile(GUEST_PROFILE);
    try {
      window.localStorage.removeItem(KEY);
    } catch {}
    const sb = createSupabaseBrowserClient();
    if (sb) sb.auth.signOut().catch(() => {});
  };

  const value = useMemo(
    () => ({
      profile,
      isLoading,
      signInModalOpen,
      setSignInModalOpen,
      signIn,
      signOut,
      updateProfile: signIn,
    }),
    [profile, isLoading, signInModalOpen]
  );

  return <UserProfileContext.Provider value={value}>{children}</UserProfileContext.Provider>;
}

export function useUserProfile() {
  return useContext(UserProfileContext);
}
