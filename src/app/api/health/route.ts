import { NextResponse } from "next/server";
import { getMarketProviderStatus } from "@/lib/providers/marketDataProvider";

export async function GET() {
  const providerStatus = getMarketProviderStatus();
  const hasSupabaseUrl = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL);
  const hasSupabaseAnonKey = Boolean(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

  return NextResponse.json({
    status: "ok",
    service: "orbistone",
    timestamp: new Date().toISOString(),
    provider: providerStatus,
    supabaseConfigured: hasSupabaseUrl && hasSupabaseAnonKey,
  });
}
