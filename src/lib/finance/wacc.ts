import type { WaccInputs, WaccResult } from "@/types/finance";

export function calculateWacc(inputs: WaccInputs): WaccResult {
  const safeEquity = Math.max(0, inputs.equityValue);
  const safeDebt = Math.max(0, inputs.debtValue);
  const totalCapital = safeEquity + safeDebt;

  const equityWeightPct = totalCapital > 0 ? (safeEquity / totalCapital) * 100 : 100;
  const debtWeightPct = totalCapital > 0 ? (safeDebt / totalCapital) * 100 : 0;

  const costOfEquityPct =
    inputs.riskFreeRatePct +
    inputs.beta * inputs.equityRiskPremiumPct +
    (inputs.sizeOrCountryRiskPremiumPct ?? 0);

  const taxMultiplier = 1 - Math.min(Math.max(inputs.effectiveTaxRatePct, 0), 99) / 100;
  const afterTaxCostOfDebtPct = inputs.preTaxCostOfDebtPct * taxMultiplier;

  const waccPct =
    (equityWeightPct / 100) * costOfEquityPct +
    (debtWeightPct / 100) * afterTaxCostOfDebtPct;

  return {
    costOfEquityPct,
    afterTaxCostOfDebtPct,
    equityWeightPct,
    debtWeightPct,
    waccPct,
  };
}
