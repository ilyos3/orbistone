import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getServerAuthContext } from "@/lib/server/authGuard";

export const dynamic = "force-dynamic";

const MarkReadSchema = z.object({
  id: z.string().min(1),
  isRead: z.boolean().default(true),
});

export async function GET() {
  const auth = await getServerAuthContext();
  return NextResponse.json({
    ok: true,
    authenticated: auth.authenticated,
    dataOrigin: "DEMO",
    notifications: [
      {
        id: "notif-1",
        title: "Backend Calculation Engine Active",
        body: "Deterministic market, portfolio, ratio, and valuation functions are verified.",
        severity: "info",
        isRead: false,
        createdAt: "2026-12-02T00:00:00.000Z",
      },
    ],
  });
}

export async function PATCH(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = MarkReadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid notification update.", details: parsed.error.flatten() }, { status: 400 });
  }

  return NextResponse.json({ ok: true, updated: parsed.data });
}
