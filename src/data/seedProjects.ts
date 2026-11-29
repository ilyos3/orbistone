import type { FinanceProjectItem } from "@/types/content";

export const SEED_PROJECTS: FinanceProjectItem[] = [
  {
    id: "proj-aapl-3stmt-dcf",
    title: "Apple Inc. — Integrated Three-Statement & DCF Valuation Model",
    category: "DCF Valuation",
    status: "Completed",
    periodLabel: "2026 Q4",
    subjectEntity: "Apple Inc. (NASDAQ: AAPL)",
    summary:
      "Full historical normalization and 5-year forecast linking Income Statement, Balance Sheet, and Cash Flow Statement with a WACC-calibrated DCF and sensitivity matrix.",
    keyTakeaways: [
      "Modeled Services vs. Products gross margin mix shift across bull, base, and bear cases",
      "Built dynamic debt/interest schedule and share repurchase waterfall",
      "Cross-checked implied intrinsic value per share against peer EV/EBITDA and P/E multiples",
    ],
    tools: ["Excel", "Three-Statement Modeling", "DCF", "Sensitivity Analysis"],
  },
  {
    id: "proj-jpm-banking-model",
    title: "JPMorgan Chase — Bank Financial & Capital Adequacy Model",
    category: "Three-Statement Model",
    status: "Completed",
    periodLabel: "2026 Q4",
    subjectEntity: "JPMorgan Chase & Co. (NYSE: JPM)",
    summary:
      "Specialized banking model forecasting Net Interest Income (NII), non-interest fee streams, provision for credit losses, and CET1 capital ratios.",
    keyTakeaways: [
      "Decomposed earning assets and interest-bearing liabilities by yield and deposit beta",
      "Evaluated Return on Tangible Common Equity (ROTCE) under varying rate paths",
    ],
    tools: ["Excel", "Bank Valuation", "Financial Modelling"],
  },
  {
    id: "proj-retail-tableau-bi",
    title: "Executive Retail Analytics & Margin Performance Dashboards",
    category: "Tableau",
    status: "Completed",
    periodLabel: "2026 Q4",
    subjectEntity: "Multi-Region Retail Dataset",
    summary:
      "Two interactive executive dashboards analyzing revenue growth, gross margin leakage, customer cohort retention, and regional store profitability.",
    keyTakeaways: [
      "Identified discount-driven margin erosion across underperforming product sub-categories",
      "Designed drill-down KPI cards and geographic profitability views for management review",
    ],
    tools: ["Tableau Desktop", "Tableau Public", "SQL", "KPI Design"],
  },
  {
    id: "proj-fpa-rolling-forecast",
    title: "Corporate FP&A Rolling 12-Month Budget & Variance Model",
    category: "FP&A",
    status: "Completed",
    periodLabel: "2026 Q3",
    subjectEntity: "Operating Enterprise Case Study",
    summary:
      "Driver-based revenue, headcount, and OpEx forecasting workbook featuring automated Budget vs. Actual variance bridges (volume, price, and mix effects).",
    keyTakeaways: [
      "Automated monthly variance commentary tables for executive reporting",
      "Built scenario toggles for hiring pace and working capital conversion days",
    ],
    tools: ["Excel", "Power BI", "FP&A", "Variance Analysis"],
  },
];
