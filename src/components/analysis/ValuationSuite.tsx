"use client";

import React, { useMemo, useState } from "react";
import { Card } from "@/components/ui/Card";
import { MetricTile } from "@/components/ui/MetricTile";
import { DataSourceTag } from "@/components/ui/DataSourceTag";
import { Badge } from "@/components/ui/Badge";
import { DataTable, type TableColumn } from "@/components/ui/DataTable";
import { calculateWacc } from "@/lib/finance/wacc";
import { runDcfValuation } from "@/lib/finance/dcf";
import type { DcfProjectionYear } from "@/types/finance";

interface CompanyPreset {
  symbol: string;
  label: string;
  riskFreeRatePct: number;
  beta: number;
  erpPct: number;
  costOfDebtPct: number;
  taxRatePct: number;
  equityValueM: number;
  debtValueM: number;
  baseFcfM: number;
  projectionYears: number;
  growthRatesCsv: string;
  terminalMethod: "PERPETUITY" | "EXIT_MULTIPLE";
  terminalGrowthPct: number;
  exitMultiple: number;
  terminalEbitdaM: number;
  netDebtM: number;
  cashM: number;
  sharesM: number;
  currentPrice: number;
}

const PRESETS: CompanyPreset[] = [
  {
    symbol: "AAPL",
    label: "Apple Inc. (AAPL)",
    riskFreeRatePct: 4.18,
    beta: 1.24,
    erpPct: 4.6,
    costOfDebtPct: 3.85,
    taxRatePct: 15.6,
    equityValueM: 3560000,
    debtValueM: 106629,
    baseFcfM: 108807,
    projectionYears: 5,
    growthRatesCsv: "8.5, 8.0, 7.5, 7.0, 6.5",
    terminalMethod: "PERPETUITY",
    terminalGrowthPct: 3.0,
    exitMultiple: 24.0,
    terminalEbitdaM: 195000,
    netDebtM: 41458,
    cashM: 65171,
    sharesM: 15160,
    currentPrice: 234.8,
  },
  {
    symbol: "MSFT",
    label: "Microsoft Corp. (MSFT)",
    riskFreeRatePct: 4.18,
    beta: 0.92,
    erpPct: 4.6,
    costOfDebtPct: 3.7,
    taxRatePct: 18.2,
    equityValueM: 3285000,
    debtValueM: 67127,
    baseFcfM: 74071,
    projectionYears: 5,
    growthRatesCsv: "14.0, 13.0, 11.5, 10.5, 9.5",
    terminalMethod: "PERPETUITY",
    terminalGrowthPct: 3.2,
    exitMultiple: 23.5,
    terminalEbitdaM: 215000,
    netDebtM: -8416,
    cashM: 75543,
    sharesM: 7430,
    currentPrice: 442.15,
  },
  {
    symbol: "JPM",
    label: "JPMorgan Chase (JPM)",
    riskFreeRatePct: 4.18,
    beta: 1.12,
    erpPct: 4.6,
    costOfDebtPct: 4.4,
    taxRatePct: 19.5,
    equityValueM: 695000,
    debtValueM: 401200,
    baseFcfM: 58471,
    projectionYears: 5,
    growthRatesCsv: "5.5, 5.0, 4.5, 4.2, 4.0",
    terminalMethod: "EXIT_MULTIPLE",
    terminalGrowthPct: 2.5,
    exitMultiple: 9.5,
    terminalEbitdaM: 96000,
    netDebtM: -180800,
    cashM: 582000,
    sharesM: 2820,
    currentPrice: 246.4,
  },
];

export function ValuationSuite() {
  const [selectedPreset, setSelectedPreset] = useState<string>("AAPL");

  const [rfPct, setRfPct] = useState<number>(4.18);
  const [beta, setBeta] = useState<number>(1.24);
  const [erpPct, setErpPct] = useState<number>(4.6);
  const [kdPct, setKdPct] = useState<number>(3.85);
  const [taxPct, setTaxPct] = useState<number>(15.6);
  const [equityM, setEquityM] = useState<number>(3560000);
  const [debtM, setDebtM] = useState<number>(106629);

  const [baseFcfM, setBaseFcfM] = useState<number>(108807);
  const [years, setYears] = useState<number>(5);
  const [growthCsv, setGrowthCsv] = useState<string>("8.5, 8.0, 7.5, 7.0, 6.5");
  const [terminalMethod, setTerminalMethod] = useState<"PERPETUITY" | "EXIT_MULTIPLE">(
    "PERPETUITY"
  );
  const [termGrowthPct, setTermGrowthPct] = useState<number>(3.0);
  const [exitMultiple, setExitMultiple] = useState<number>(24.0);
  const [terminalEbitdaM, setTerminalEbitdaM] = useState<number>(195000);
  const [netDebtM, setNetDebtM] = useState<number>(41458);
  const [cashM, setCashM] = useState<number>(65171);
  const [sharesM, setSharesM] = useState<number>(15160);
  const [currentPrice, setCurrentPrice] = useState<number>(234.8);
  const [overrideWacc, setOverrideWacc] = useState<boolean>(false);
  const [manualWaccPct, setManualWaccPct] = useState<number>(9.2);

  const applyPreset = (sym: string) => {
    const p = PRESETS.find((item) => item.symbol === sym);
    if (!p) return;
    setSelectedPreset(p.symbol);
    setRfPct(p.riskFreeRatePct);
    setBeta(p.beta);
    setErpPct(p.erpPct);
    setKdPct(p.costOfDebtPct);
    setTaxPct(p.taxRatePct);
    setEquityM(p.equityValueM);
    setDebtM(p.debtValueM);
    setBaseFcfM(p.baseFcfM);
    setYears(p.projectionYears);
    setGrowthCsv(p.growthRatesCsv);
    setTerminalMethod(p.terminalMethod);
    setTermGrowthPct(p.terminalGrowthPct);
    setExitMultiple(p.exitMultiple);
    setTerminalEbitdaM(p.terminalEbitdaM);
    setNetDebtM(p.netDebtM);
    setCashM(p.cashM);
    setSharesM(p.sharesM);
    setCurrentPrice(p.currentPrice);
  };

  const waccResult = useMemo(
    () =>
      calculateWacc({
        riskFreeRatePct: rfPct,
        beta,
        equityRiskPremiumPct: erpPct,
        preTaxCostOfDebtPct: kdPct,
        effectiveTaxRatePct: taxPct,
        equityValue: equityM,
        debtValue: debtM,
      }),
    [rfPct, beta, erpPct, kdPct, taxPct, equityM, debtM]
  );

  const effectiveDiscountRatePct = overrideWacc ? manualWaccPct : waccResult.waccPct;

  const parsedRates = useMemo(() => {
    const rates = growthCsv
      .split(",")
      .map((s) => Number(s.trim()))
      .filter((n) => Number.isFinite(n));
    return rates.length > 0 ? rates : [5];
  }, [growthCsv]);

  const dcfResult = useMemo(
    () =>
      runDcfValuation({
        baseFreeCashFlow: baseFcfM,
        projectionYears: years,
        growthRatesPct: parsedRates,
        discountRateWaccPct: effectiveDiscountRatePct,
        terminalMethod,
        terminalGrowthRatePct: termGrowthPct,
        exitEvToEbitdaMultiple: exitMultiple,
        terminalEbitda: terminalEbitdaM,
        netDebt: netDebtM,
        cashAndEquivalents: cashM,
        sharesOutstanding: sharesM,
        currentSharePrice: currentPrice,
      }),
    [
      baseFcfM,
      years,
      parsedRates,
      effectiveDiscountRatePct,
      terminalMethod,
      termGrowthPct,
      exitMultiple,
      terminalEbitdaM,
      netDebtM,
      cashM,
      sharesM,
      currentPrice,
    ]
  );

  const sensitivityMatrix = useMemo(() => {
    const waccSteps = [-1.0, -0.5, 0, 0.5, 1.0].map((d) =>
      Number((effectiveDiscountRatePct + d).toFixed(2))
    );
    const gSteps = [-0.5, -0.25, 0, 0.25, 0.5].map((d) =>
      Number((termGrowthPct + d).toFixed(2))
    );

    return {
      waccSteps,
      gSteps,
      grid: waccSteps.map((w) =>
        gSteps.map((g) => {
          const res = runDcfValuation({
            baseFreeCashFlow: baseFcfM,
            projectionYears: years,
            growthRatesPct: parsedRates,
            discountRateWaccPct: Math.max(w, g + 1.0),
            terminalMethod: "PERPETUITY",
            terminalGrowthRatePct: g,
            exitEvToEbitdaMultiple: exitMultiple,
            terminalEbitda: terminalEbitdaM,
            netDebt: netDebtM,
            cashAndEquivalents: cashM,
            sharesOutstanding: sharesM,
            currentSharePrice: currentPrice,
          });
          return res.impliedSharePrice;
        })
      ),
    };
  }, [
    effectiveDiscountRatePct,
    termGrowthPct,
    baseFcfM,
    years,
    parsedRates,
    exitMultiple,
    terminalEbitdaM,
    netDebtM,
    cashM,
    sharesM,
    currentPrice,
  ]);

  const projectionColumns: TableColumn<DcfProjectionYear>[] = [
    {
      key: "year",
      header: "Year",
      render: (row) => <span className="font-semibold">Y{row.year}</span>,
    },
    {
      key: "growth",
      header: "FCF Growth",
      align: "right",
      render: (row) => `${row.growthRatePct.toFixed(1)}%`,
    },
    {
      key: "fcf",
      header: "Projected FCF ($M)",
      align: "right",
      render: (row) =>
        row.projectedFcf.toLocaleString(undefined, { maximumFractionDigits: 0 }),
    },
    {
      key: "df",
      header: "Discount Factor",
      align: "right",
      render: (row) => row.discountFactor.toFixed(3),
    },
    {
      key: "pv",
      header: "PV of FCF ($M)",
      align: "right",
      render: (row) => (
        <span className="font-semibold">
          {row.presentValueFcf.toLocaleString(undefined, { maximumFractionDigits: 0 })}
        </span>
      ),
    },
  ];

  const upside = dcfResult.upsideDownsidePct ?? 0;

  return (
    <div className="space-y-6">
      <Card
        title="Valuation & Discount Rate Workbench"
        subtitle="Hypothetical / forecast DCF intrinsic valuation with CAPM WACC and sensitivity matrix"
        action={<DataSourceTag origin="DEMO" label="Model Assumptions" />}
      >
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 text-xs font-medium text-[var(--text-secondary)]">Presets:</span>
          {PRESETS.map((p) => (
            <button
              key={p.symbol}
              type="button"
              onClick={() => applyPreset(p.symbol)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                selectedPreset === p.symbol
                  ? "border-[#2563EB] bg-[#2563EB] text-white"
                  : "border-[var(--border-subtle)] bg-[var(--bg-muted)] text-[var(--text-primary)]"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricTile
          label="Calculated WACC"
          value={`${waccResult.waccPct.toFixed(2)}%`}
          subtext={`Ke: ${waccResult.costOfEquityPct.toFixed(2)}% · Kd(AT): ${waccResult.afterTaxCostOfDebtPct.toFixed(2)}%`}
          badge={<Badge variant="primary">CAPM + Capital</Badge>}
        />
        <MetricTile
          label="Implied Enterprise Value"
          value={`$${(dcfResult.enterpriseValue / 1000).toFixed(1)}B`}
          subtext={`PV FCF: $${(dcfResult.pvOfExplicitFcf / 1000).toFixed(1)}B · PV TV: $${(
            dcfResult.pvOfTerminalValue / 1000
          ).toFixed(1)}B`}
        />
        <MetricTile
          label="Implied Share Price"
          value={`$${dcfResult.impliedSharePrice.toFixed(2)}`}
          subtext={`Current Ref: $${currentPrice.toFixed(2)}`}
          badge={<Badge variant="neutral">DCF Output</Badge>}
        />
        <MetricTile
          label="Implied Upside / Downside"
          value={`${upside >= 0 ? "+" : ""}${upside.toFixed(1)}%`}
          delta={upside >= 0 ? "Above Ref" : "Below Ref"}
          trend={upside >= 0 ? "up" : "down"}
          subtext={`Implied Equity: $${(dcfResult.equityValue / 1000).toFixed(1)}B`}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card title="WACC Calculator" subtitle="Weighted Average Cost of Capital">
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <label className="block font-medium">Risk-Free Rate (%)</label>
              <input
                type="number"
                step="0.01"
                value={rfPct}
                onChange={(e) => setRfPct(Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-3 py-1.5"
              />
            </div>
            <div>
              <label className="block font-medium">Beta (β)</label>
              <input
                type="number"
                step="0.01"
                value={beta}
                onChange={(e) => setBeta(Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-3 py-1.5"
              />
            </div>
            <div>
              <label className="block font-medium">Equity Risk Premium (%)</label>
              <input
                type="number"
                step="0.05"
                value={erpPct}
                onChange={(e) => setErpPct(Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-3 py-1.5"
              />
            </div>
            <div>
              <label className="block font-medium">Pre-Tax Cost of Debt (%)</label>
              <input
                type="number"
                step="0.05"
                value={kdPct}
                onChange={(e) => setKdPct(Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-3 py-1.5"
              />
            </div>
            <div>
              <label className="block font-medium">Effective Tax Rate (%)</label>
              <input
                type="number"
                step="0.1"
                value={taxPct}
                onChange={(e) => setTaxPct(Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-3 py-1.5"
              />
            </div>
            <div>
              <label className="block font-medium">Equity Weight / Debt Weight</label>
              <div className="tabular-nums mt-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-3 py-1.5 font-medium">
                {waccResult.equityWeightPct.toFixed(1)}% / {waccResult.debtWeightPct.toFixed(1)}%
              </div>
            </div>
            <div>
              <label className="block font-medium">Equity Value ($M)</label>
              <input
                type="number"
                step="1000"
                value={equityM}
                onChange={(e) => setEquityM(Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-3 py-1.5"
              />
            </div>
            <div>
              <label className="block font-medium">Total Debt ($M)</label>
              <input
                type="number"
                step="1000"
                value={debtM}
                onChange={(e) => setDebtM(Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-3 py-1.5"
              />
            </div>
          </div>
        </Card>

        <Card title="DCF Valuation Model" subtitle="Free cash flow discounting & terminal value">
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <label className="block font-medium">Base FCF ($M)</label>
              <input
                type="number"
                step="500"
                value={baseFcfM}
                onChange={(e) => setBaseFcfM(Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-3 py-1.5"
              />
            </div>
            <div>
              <label className="block font-medium">Projection Years (1–15)</label>
              <input
                type="number"
                min={1}
                max={15}
                value={years}
                onChange={(e) => setYears(Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-3 py-1.5"
              />
            </div>
            <div className="col-span-2">
              <label className="block font-medium">
                Annual FCF Growth Rates (% comma-separated)
              </label>
              <input
                type="text"
                value={growthCsv}
                onChange={(e) => setGrowthCsv(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-3 py-1.5"
              />
            </div>
            <div>
              <label className="block font-medium">Terminal Method</label>
              <select
                value={terminalMethod}
                onChange={(e) =>
                  setTerminalMethod(e.target.value as "PERPETUITY" | "EXIT_MULTIPLE")
                }
                className="mt-1 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-3 py-1.5"
              >
                <option value="PERPETUITY">Perpetuity Growth</option>
                <option value="EXIT_MULTIPLE">Exit EV/EBITDA Multiple</option>
              </select>
            </div>
            <div>
              <label className="block font-medium">
                {terminalMethod === "PERPETUITY"
                  ? "Terminal Growth Rate (%)"
                  : "Exit EV/EBITDA Multiple (x)"}
              </label>
              {terminalMethod === "PERPETUITY" ? (
                <input
                  type="number"
                  step="0.1"
                  value={termGrowthPct}
                  onChange={(e) => setTermGrowthPct(Number(e.target.value))}
                  className="mt-1 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-3 py-1.5"
                />
              ) : (
                <input
                  type="number"
                  step="0.5"
                  value={exitMultiple}
                  onChange={(e) => setExitMultiple(Number(e.target.value))}
                  className="mt-1 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-3 py-1.5"
                />
              )}
            </div>
            <div>
              <label className="block font-medium">Net Debt ($M)</label>
              <input
                type="number"
                step="500"
                value={netDebtM}
                onChange={(e) => setNetDebtM(Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-3 py-1.5"
              />
            </div>
            <div>
              <label className="block font-medium">Cash &amp; Equiv. ($M)</label>
              <input
                type="number"
                step="500"
                value={cashM}
                onChange={(e) => setCashM(Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-3 py-1.5"
              />
            </div>
            <div>
              <label className="block font-medium">Shares Out. (M)</label>
              <input
                type="number"
                step="10"
                value={sharesM}
                onChange={(e) => setSharesM(Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-3 py-1.5"
              />
            </div>
            <div>
              <label className="block font-medium">Reference Share Price ($)</label>
              <input
                type="number"
                step="0.01"
                value={currentPrice}
                onChange={(e) => setCurrentPrice(Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-3 py-1.5"
              />
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3 text-xs">
            <label className="flex items-center gap-2 font-medium">
              <input
                type="checkbox"
                checked={overrideWacc}
                onChange={(e) => setOverrideWacc(e.target.checked)}
              />
              Override DCF discount rate manually
            </label>
            {overrideWacc ? (
              <input
                type="number"
                step="0.1"
                value={manualWaccPct}
                onChange={(e) => setManualWaccPct(Number(e.target.value))}
                className="w-24 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-2.5 py-1"
              />
            ) : (
              <span className="tabular-nums text-[var(--text-secondary)]">
                Using WACC: {waccResult.waccPct.toFixed(2)}%
              </span>
            )}
          </div>
        </Card>
      </div>

      {/* WACC x Terminal Growth Sensitivity Matrix */}
      <Card
        title="Implied Share Price Sensitivity (WACC × Terminal Growth)"
        subtitle="Hypothetical sensitivity grid around active discount rate and perpetuity growth assumptions"
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left font-mono text-xs">
            <thead className="border-b border-[var(--border-subtle)] text-[var(--text-secondary)]">
              <tr>
                <th className="py-2 pr-3">WACC \ g</th>
                {sensitivityMatrix.gSteps.map((g) => (
                  <th key={g} className="py-2 text-right">
                    {g.toFixed(2)}%
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {sensitivityMatrix.grid.map((row, rIdx) => (
                <tr key={sensitivityMatrix.waccSteps[rIdx]}>
                  <td className="py-2 pr-3 font-semibold text-[#2563EB]">
                    {sensitivityMatrix.waccSteps[rIdx].toFixed(2)}%
                  </td>
                  {row.map((val, cIdx) => {
                    const isAbove = val >= currentPrice;
                    return (
                      <td
                        key={`${rIdx}-${cIdx}`}
                        className={`py-2 text-right font-semibold ${
                          isAbove ? "text-[#16A34A]" : "text-[#DC2626]"
                        }`}
                      >
                        ${val.toFixed(2)}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Card
        title="Explicit Forecast Cash Flow Schedule"
        subtitle={`Discounted at ${effectiveDiscountRatePct.toFixed(2)}% · Assumptions & limitations apply`}
        noPadding
      >
        <DataTable
          columns={projectionColumns}
          rows={dcfResult.projections}
          rowKey={(row) => String(row.year)}
        />
      </Card>
    </div>
  );
}
