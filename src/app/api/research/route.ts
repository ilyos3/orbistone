import { NextRequest, NextResponse } from "next/server";
import { SEED_COMPANY_RESEARCH } from "@/data/seedResearch";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const symbol = searchParams.get("symbol")?.trim().toUpperCase();
  const q = searchParams.get("q")?.trim().toLowerCase();

  if (symbol) {
    const profile = SEED_COMPANY_RESEARCH.find(
      (c) => c.symbol.toUpperCase() === symbol
    );
    if (!profile) {
      return NextResponse.json(
        { error: `Research profile not found for symbol ${symbol}` },
        { status: 404 }
      );
    }
    return NextResponse.json({
      dataOrigin: profile.dataOrigin,
      company: profile,
    });
  }

  const companies = q
    ? SEED_COMPANY_RESEARCH.filter(
        (c) =>
          c.symbol.toLowerCase().includes(q) ||
          c.companyName.toLowerCase().includes(q) ||
          c.sector.toLowerCase().includes(q) ||
          c.industry.toLowerCase().includes(q)
      )
    : SEED_COMPANY_RESEARCH;

  return NextResponse.json({
    dataOrigin: "DEMO",
    count: companies.length,
    companies,
  });
}
