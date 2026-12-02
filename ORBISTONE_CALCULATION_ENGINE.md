# ORBISTONE Financial Calculation Engine

## 1. Architecture & Rules
- All financial calculations live in shared pure functions under `src/lib/finance/` (`calculationEngine.ts`, `dcf.ts`, `wacc.ts`, `ratios.ts`, `portfolio.ts`, `budgetEngine.ts`, `forecastEngine.ts`) rather than ad-hoc math inside React components.
- Missing inputs or zero denominators return `undefined` or `null` rather than silently treating missing values as zero or producing `NaN` / `Infinity`.
- Explicit units, reporting periods, and currencies accompany inputs and outputs.

## 2. Implemented Calculation Modules
- **Market Analytics**: `calculatePriceChange`, `calculateSimpleReturns`, `calculateSma`, `calculateEma`, `calculateRsi`, `calculateMacd`, `calculateBollingerBands`.
- **Fundamental & Ratio Analysis**: `calculateFundamentalMetrics` (gross/operating/net margins, revenue & earnings growth, ROE, ROA, ROIC, current/quick ratios, debt-to-equity, interest coverage, free cash flow).
- **Portfolio Analytics**: `calculatePortfolioAnalytics`, `calculateTwrDecimal`, `calculateMwrApproxPct`, `calculateMaxDrawdownPct` (cost basis, realised/unrealised P&L, weights, HHI concentration, volatility, beta, drawdown, TWR/MWR).
- **Corporate Finance**: `verifyBalanceSheetEquation`, `computeVariance`, `computePersonalPeriodTotals`.
- **Valuation**: `runDcfValuation`, `calculateWacc`.
