import { NextResponse } from "next/server";
import { getServerAuthContext, requireAdminResponse } from "@/lib/server/authGuard";
import { getMarketProviderStatus } from "@/lib/providers/marketDataProvider";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await getServerAuthContext();
  const denied = requireAdminResponse(auth);
  if (denied) return denied;

  return NextResponse.json({
    ok: true,
    role: auth.role,
    providerStatus: getMarketProviderStatus(),
    timestamp: new Date().toISOString(),
  });
}
