import { NextRequest, NextResponse } from "next/server";
import { SEED_MACRO_INDICATORS, SEED_MARKET_INSTRUMENTS } from "@/data/seedMarkets";
import {
  filterInstrumentsByQuery,
  getMarketProviderStatus,
  normalizeMacroIndicators,
} from "@/lib/providers/marketDataProvider";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q") ?? undefined;
  const assetClass = searchParams.get("assetClass") ?? undefined;

  const providerStatus = getMarketProviderStatus();
  const instruments = filterInstrumentsByQuery(
    SEED_MARKET_INSTRUMENTS,
    query,
    assetClass
  );
  const macroIndicators = normalizeMacroIndicators(SEED_MACRO_INDICATORS);

  return NextResponse.json({
    dataOrigin: "DEMO",
    provider: providerStatus,
    count: instruments.length,
    instruments,
    macroIndicators,
  });
}
