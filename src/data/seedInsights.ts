import type { InsightArticle } from "@/types/content";

export const SEED_INSIGHTS: InsightArticle[] = [
  {
    slug: "building-disciplined-dcf-models",
    title: "Building Disciplined Discounted Cash Flow Models",
    subtitle:
      "Why terminal value discipline, reinvestment rate consistency, and WACC calibration matter more than spreadsheet complexity.",
    category: "Financial Education",
    author: "ORBISTONE Research Desk",
    publishedAt: "2026-11-18",
    readTimeMinutes: 6,
    tags: ["DCF", "Valuation", "WACC", "Free Cash Flow"],
    summary:
      "A practical walkthrough of linking operating margins, working capital intensity, and return on invested capital to realistic terminal assumptions.",
    bodyParagraphs: [
      "In institutional valuation practice, the majority of intrinsic enterprise value in a five-to-ten-year discounted cash flow model often resides in the terminal value. Small shifts in the perpetuity growth rate or weighted average cost of capital can swing implied equity value by twenty percent or more.",
      "Rather than treating revenue growth and terminal growth independently, analysts should verify that the implied steady-state reinvestment rate (g / ROIC) aligns with the firm's competitive moat and capital intensity.",
      "Always pair a base-case DCF with a two-dimensional sensitivity table across WACC and terminal growth, and cross-check the implied exit EV/EBITDA multiple against peer trading multiples.",
    ],
  },
  {
    slug: "interpreting-yield-curves-and-equity-multiples",
    title: "Yield Curve Regimes and Equity Duration",
    subtitle:
      "How shifts in real risk-free yields transmit into valuation multiples across high-growth versus cash-generative value equities.",
    category: "Economic Analysis",
    author: "ORBISTONE Macro Strategy",
    publishedAt: "2026-11-12",
    readTimeMinutes: 5,
    tags: ["Rates", "Macroeconomics", "Equity Duration", "Multiples"],
    summary:
      "Long-duration cash flows exhibit heightened sensitivity to discount rate shocks compared to businesses returning near-term free cash flow.",
    bodyParagraphs: [
      "Just like fixed-income instruments, equities possess effective duration determined by the timing of their expected cash flows. Companies whose valuation relies heavily on cash flows ten or more years out experience sharper multiple compression when real yields rise.",
      "Conversely, enterprises with high current free cash flow yields, pricing power, and low net leverage tend to defend valuation multiples more effectively across tightening cycles.",
    ],
  },
  {
    slug: "separating-actual-and-simulated-portfolios",
    title: "Risk Governance: Separating Live Capital from Strategy Simulation",
    subtitle:
      "Designing clean audit trails between executed portfolio positions and paper-traded hypotheses.",
    category: "Investment Perspectives",
    author: "ORBISTONE Portfolio Engineering",
    publishedAt: "2026-11-05",
    readTimeMinutes: 4,
    tags: ["Portfolio Management", "Risk", "Position Sizing"],
    summary:
      "Maintaining strict separation between actual holdings and simulated strategies prevents hindsight bias and clarifies true risk-adjusted performance.",
    bodyParagraphs: [
      "Blending paper trades with executed capital distorts performance attribution and obscures real drawdown exposure. Every position and transaction ledger should carry an explicit ledger classification.",
      "Within ORBISTONE, Actual Portfolio tracking measures realized capital allocation, cost basis, and concentration risk, while the Simulated Portfolio provides a sandbox for testing sizing rules before committing capital.",
    ],
  },
];
