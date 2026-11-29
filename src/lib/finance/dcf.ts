import type { DcfInputs, DcfProjectionYear, DcfResult } from "@/types/finance";

export function runDcfValuation(inputs: DcfInputs): DcfResult {
  const years = Math.max(1, Math.min(15, Math.round(inputs.projectionYears)));
  const waccDecimal = inputs.discountRateWaccPct / 100;
  const termGrowthDecimal = inputs.terminalGrowthRatePct / 100;

  const projections: DcfProjectionYear[] = [];
  let currentFcf = inputs.baseFreeCashFlow;
  let pvOfExplicitFcf = 0;

  for (let i = 1; i <= years; i += 1) {
    const gPct =
      inputs.growthRatesPct[i - 1] ??
      inputs.growthRatesPct[inputs.growthRatesPct.length - 1] ??
      0;
    currentFcf = currentFcf * (1 + gPct / 100);
    const discountFactor = Math.pow(1 + waccDecimal, i);
    const presentValueFcf = discountFactor > 0 ? currentFcf / discountFactor : currentFcf;

    pvOfExplicitFcf += presentValueFcf;
    projections.push({
      year: i,
      growthRatePct: gPct,
      projectedFcf: currentFcf,
      discountFactor,
      presentValueFcf,
    });
  }

  let terminalValue = 0;
  if (inputs.terminalMethod === "EXIT_MULTIPLE") {
    const baseEbitda =
      typeof inputs.terminalEbitda === "number" && inputs.terminalEbitda > 0
        ? inputs.terminalEbitda
        : currentFcf * 1.25;
    terminalValue = baseEbitda * inputs.exitEvToEbitdaMultiple;
  } else {
    const spread = Math.max(0.005, waccDecimal - termGrowthDecimal);
    terminalValue = (currentFcf * (1 + termGrowthDecimal)) / spread;
  }

  const finalDiscountFactor = Math.pow(1 + waccDecimal, years);
  const pvOfTerminalValue =
    finalDiscountFactor > 0 ? terminalValue / finalDiscountFactor : terminalValue;

  const enterpriseValue = pvOfExplicitFcf + pvOfTerminalValue;
  const equityValue =
    enterpriseValue - inputs.netDebt + inputs.cashAndEquivalents;

  const impliedSharePrice =
    inputs.sharesOutstanding > 0 ? equityValue / inputs.sharesOutstanding : 0;

  const upsideDownsidePct =
    typeof inputs.currentSharePrice === "number" && inputs.currentSharePrice > 0
      ? ((impliedSharePrice - inputs.currentSharePrice) / inputs.currentSharePrice) * 100
      : undefined;

  return {
    projections,
    pvOfExplicitFcf,
    pvOfTerminalValue,
    enterpriseValue,
    equityValue,
    impliedSharePrice,
    upsideDownsidePct,
  };
}
