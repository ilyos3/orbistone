import { NextResponse } from "next/server";
import { getServerAuthContext } from "@/lib/server/authGuard";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await getServerAuthContext();
  return NextResponse.json({
    ok: true,
    authenticated: auth.authenticated,
    dataOrigin: "DEMO",
    currentPlan: {
      code: "starter",
      name: "Starter Workspace",
      status: "active",
      monthlyPriceUsd: 0,
      aiRequestsUsed: 0,
      aiRequestsLimit: 100,
    },
    availablePlans: [
      { code: "starter", name: "Starter", monthlyPriceUsd: 0, aiRequestsLimit: 100 },
      { code: "pro", name: "Analyst Pro", monthlyPriceUsd: 29, aiRequestsLimit: 1000 },
      { code: "enterprise", name: "Corporate & Team", monthlyPriceUsd: 99, aiRequestsLimit: 10000 },
    ],
  });
}
