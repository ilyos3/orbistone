import { NextResponse } from "next/server";
import { getMarketProviderStatus } from "@/lib/providers/marketDataProvider";

export async function GET() {
  const providerStatus = getMarketProviderStatus();
  const hasSupabaseUrl = Boolean(
    process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL,
  );
  const hasSupabasePublishableKey = Boolean(
    process.env.SUPABASE_PUBLISHABLE_KEY ||
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  );

  return NextResponse.json({
    status: "ok",
    service: "orbistone",
    timestamp: new Date().toISOString(),
    provider: providerStatus,
    supabaseConfigured: hasSupabaseUrl && hasSupabasePublishableKey,
  });
}
