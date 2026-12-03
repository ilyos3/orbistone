import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import type { AuthContext } from "@/lib/server/authGuard";

const GUEST_SESSION_COOKIE = "orbistone_guest_session";
const UUID_PATTERN = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;

export interface RequestActor {
  actorKey: string;
  guestSessionId: string | null;
}

export function getRequestActor(
  request: NextRequest,
  auth: Pick<AuthContext, "authenticated" | "userId">
): RequestActor {
  if (auth.authenticated && auth.userId) {
    return { actorKey: auth.userId, guestSessionId: null };
  }

  const existingSessionId = request.cookies.get(GUEST_SESSION_COOKIE)?.value;
  const hasValidSessionId =
    existingSessionId !== undefined && UUID_PATTERN.test(existingSessionId);
  const guestSessionId = hasValidSessionId ? existingSessionId : randomUUID();

  return {
    actorKey: `guest:${guestSessionId}`,
    guestSessionId: hasValidSessionId ? null : guestSessionId,
  };
}

export function attachGuestSessionCookie(
  response: NextResponse,
  actor: RequestActor
): NextResponse {
  if (actor.guestSessionId) {
    response.cookies.set(GUEST_SESSION_COOKIE, actor.guestSessionId, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });
  }

  return response;
}
