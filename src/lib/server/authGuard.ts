import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export type AppRole = "guest" | "user" | "analyst" | "admin";

export interface AuthContext {
  supabaseConfigured: boolean;
  authenticated: boolean;
  userId: string | null;
  email: string | null;
  role: AppRole;
  organisationId: string | null;
}

export async function getServerAuthContext(): Promise<AuthContext> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return {
      supabaseConfigured: false,
      authenticated: false,
      userId: null,
      email: null,
      role: "guest",
      organisationId: null,
    };
  }

  try {
    const { data, error } = await supabase.auth.getUser();
    if (error || !data?.user) {
      return {
        supabaseConfigured: true,
        authenticated: false,
        userId: null,
        email: null,
        role: "guest",
        organisationId: null,
      };
    }

    const user = data.user;
    let role: AppRole = "user";
    let organisationId: string | null = null;

    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .maybeSingle();

    if (profile?.role === "admin" || profile?.role === "analyst" || profile?.role === "user") {
      role = profile.role;
    }

    const { data: membership } = await supabase
      .from("organisation_members")
      .select("organisation_id")
      .eq("user_id", user.id)
      .limit(1)
      .maybeSingle();

    if (membership?.organisation_id) {
      organisationId = String(membership.organisation_id);
    }

    return {
      supabaseConfigured: true,
      authenticated: true,
      userId: user.id,
      email: user.email ?? null,
      role,
      organisationId,
    };
  } catch {
    return {
      supabaseConfigured: true,
      authenticated: false,
      userId: null,
      email: null,
      role: "guest",
      organisationId: null,
    };
  }
}

export function requireAdminResponse(ctx: AuthContext): NextResponse | null {
  if (!ctx.supabaseConfigured) {
    return NextResponse.json(
      {
        error: "Supabase authentication is not configured yet.",
        code: "SUPABASE_NOT_CONFIGURED",
      },
      { status: 503 }
    );
  }
  if (!ctx.authenticated || !ctx.userId) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  if (ctx.role !== "admin") {
    return NextResponse.json({ error: "Administrator privileges required." }, { status: 403 });
  }
  return null;
}
