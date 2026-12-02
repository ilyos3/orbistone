import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getServerAuthContext } from "@/lib/server/authGuard";

export const dynamic = "force-dynamic";

const CreateReportSchema = z.object({
  title: z.string().trim().min(1).max(160),
  category: z.enum(["research", "portfolio", "corporate_finance", "ai_studio"]).default("research"),
  summary: z.string().max(2000).default(""),
});

export async function GET() {
  const auth = await getServerAuthContext();
  return NextResponse.json({
    ok: true,
    authenticated: auth.authenticated,
    dataOrigin: "DEMO",
    reports: [
      {
        id: "rpt-demo-1",
        title: "Equity Valuation & Margin Snapshot",
        category: "research",
        createdAt: "2026-12-01T00:00:00.000Z",
        dataOrigin: "DEMO",
      },
    ],
  });
}

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = CreateReportSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid report payload.", details: parsed.error.flatten() }, { status: 400 });
  }

  return NextResponse.json(
    {
      ok: true,
      dataOrigin: "DEMO",
      report: {
        id: `rpt-${Date.now()}`,
        ...parsed.data,
        createdAt: new Date().toISOString(),
      },
    },
    { status: 201 }
  );
}
