export interface SubPageItem {
  label: string;
  href: string;
  group?: string;
}

export interface NavItem {
  num: string;
  label: string;
  href: string;
  sectionKey:
    | "dashboard"
    | "markets"
    | "research"
    | "portfolio"
    | "trading"
    | "analysis"
    | "insights"
    | "corporate-finance"
    | "advisory"
    | "academy";
  subPages: SubPageItem[];
}

export interface ExtraNavGroup {
  title: string;
  items: SubPageItem[];
}

export const NAV_ITEMS: NavItem[] = [
  {
    num: "01",
    label: "Dashboard",
    href: "/",
    sectionKey: "dashboard",
    subPages: [
      { label: "Overview", href: "/" },
      { label: "Market Snapshot", href: "/dashboard/market-snapshot" },
      { label: "Watchlist", href: "/dashboard/watchlist" },
      { label: "My Activity", href: "/dashboard/my-activity" },
      { label: "Notifications", href: "/dashboard/notifications" },
      { label: "Budget Planner", href: "/dashboard/budget-planner" },
      { label: "AI Studio", href: "/ai-studio" },
      { label: "Reports", href: "/reports" },
    ],
  },
  {
    num: "02",
    label: "Markets",
    href: "/markets",
    sectionKey: "markets",
    subPages: [
      { label: "Global Markets", href: "/markets" },
      { label: "Market Indices", href: "/markets/market-indices" },
      { label: "Forex Markets", href: "/markets/forex-markets" },
      { label: "Commodities", href: "/markets/commodities" },
      { label: "Cryptocurrency", href: "/markets/cryptocurrency" },
      { label: "Global Exchanges", href: "/markets/global-exchanges" },
      { label: "Economic Calendar", href: "/markets/economic-calendar" },
      { label: "Market Screener", href: "/markets/market-screener" },
    ],
  },
  {
    num: "03",
    label: "Research",
    href: "/research",
    sectionKey: "research",
    subPages: [
      { label: "Equity Research", href: "/research" },
      { label: "Company Profiles", href: "/research/company-profiles" },
      { label: "Industry Research", href: "/research/industry-research" },
      { label: "Analyst Reports", href: "/research/analyst-reports" },
      { label: "Earnings Analysis", href: "/research/earnings-analysis" },
      { label: "Investment Theses", href: "/research/investment-theses" },
    ],
  },
  {
    num: "04",
    label: "Portfolio",
    href: "/portfolio",
    sectionKey: "portfolio",
    subPages: [
      { label: "My Portfolios", href: "/portfolio" },
      { label: "Asset Allocation", href: "/portfolio/asset-allocation" },
      { label: "Portfolio Performance", href: "/portfolio/portfolio-performance" },
      { label: "Risk & Exposure", href: "/portfolio/risk-and-exposure" },
      { label: "Holdings", href: "/portfolio/holdings" },
      { label: "Dividend Tracking", href: "/portfolio/dividend-tracking" },
      { label: "Benchmark Comparison", href: "/portfolio/benchmark-comparison" },
    ],
  },
  {
    num: "05",
    label: "Trading",
    href: "/trading",
    sectionKey: "trading",
    subPages: [
      { label: "Trading Simulator", href: "/trading" },
      { label: "Trading Journal", href: "/trading/trading-journal" },
      { label: "Trade History", href: "/trading/trade-history" },
      { label: "Performance Analytics", href: "/trading/performance-analytics" },
      { label: "Risk Analytics", href: "/trading/risk-analytics" },
      { label: "Strategy Analysis", href: "/trading/strategy-analysis" },
      { label: "Trading Calendar", href: "/trading/trading-calendar" },
      { label: "Trading Leaderboard", href: "/trading/trading-leaderboard" },
    ],
  },
  {
    num: "06",
    label: "Analysis",
    href: "/analysis",
    sectionKey: "analysis",
    subPages: [
      { label: "DCF Valuation", href: "/analysis" },
      { label: "Financial Ratios", href: "/analysis/financial-ratios" },
      { label: "Company Comparison", href: "/analysis/company-comparison" },
      { label: "Comparable Company Analysis", href: "/analysis/comparable-company-analysis" },
      { label: "Financial Modelling", href: "/analysis/financial-modelling" },
      { label: "Three-Statement Modelling", href: "/analysis/three-statement-modelling" },
      { label: "Sensitivity Analysis", href: "/analysis/sensitivity-analysis" },
      { label: "Investment Analysis", href: "/analysis/investment-analysis" },
    ],
  },
  {
    num: "07",
    label: "Insights",
    href: "/insights",
    sectionKey: "insights",
    subPages: [
      { label: "Market Insights", href: "/insights" },
      { label: "Macroeconomic Insights", href: "/insights/macroeconomic-insights" },
      { label: "Sector Insights", href: "/insights/sector-insights" },
      { label: "Market Commentary", href: "/insights/market-commentary" },
      { label: "Global Economic Updates", href: "/insights/global-economic-updates" },
      { label: "Financial Research Briefs", href: "/insights/financial-research-briefs" },
    ],
  },
  {
    num: "08",
    label: "Corporate Finance",
    href: "/corporate-finance",
    sectionKey: "corporate-finance",
    subPages: [
      { label: "FP&A Dashboard", href: "/corporate-finance" },
      { label: "Financial Statements", href: "/corporate-finance/financial-statements" },
      { label: "Budgeting", href: "/corporate-finance/budgeting" },
      { label: "Financial Forecasting", href: "/corporate-finance/financial-forecasting" },
      { label: "Variance Analysis", href: "/corporate-finance/variance-analysis" },
      { label: "Scenario Planning", href: "/corporate-finance/scenario-planning" },
      { label: "Cash Flow Planning", href: "/corporate-finance/cash-flow-planning" },
      { label: "Profitability Analysis", href: "/corporate-finance/profitability-analysis" },
      { label: "KPI Management", href: "/corporate-finance/kpi-management" },
      { label: "Financial Planning", href: "/corporate-finance/financial-planning" },
      { label: "Budget Builder", href: "/corporate-finance/budget-builder", group: "Corporate Finance Tools" },
      { label: "Forecast Builder", href: "/corporate-finance/forecast-builder", group: "Corporate Finance Tools" },
      { label: "Scenario Simulator", href: "/corporate-finance/scenario-simulator", group: "Corporate Finance Tools" },
      { label: "Cash Flow Simulator", href: "/corporate-finance/cash-flow-simulator", group: "Corporate Finance Tools" },
      { label: "Financial Performance Tracker", href: "/corporate-finance/financial-performance-tracker", group: "Corporate Finance Tools" },
    ],
  },
  {
    num: "09",
    label: "Advisory",
    href: "/advisory",
    sectionKey: "advisory",
    subPages: [
      { label: "Advisory Overview", href: "/advisory" },
      { label: "Financial Modelling Services", href: "/advisory/financial-modelling-services" },
      { label: "Business Valuation", href: "/advisory/business-valuation" },
      { label: "FP&A Services", href: "/advisory/fpa-services" },
      { label: "Business Financial Analysis", href: "/advisory/business-financial-analysis" },
      { label: "M&A Support", href: "/advisory/ma-support" },
      { label: "Financial Due Diligence", href: "/advisory/financial-due-diligence" },
      { label: "Startup Financial Planning", href: "/advisory/startup-financial-planning" },
      { label: "Feasibility Studies", href: "/advisory/feasibility-studies" },
      { label: "Case Studies", href: "/advisory/case-studies" },
      { label: "Request a Consultation", href: "/advisory/request-a-consultation" },
      { label: "Client Dashboard", href: "/advisory/client-dashboard", group: "Client Portal" },
      { label: "My Projects", href: "/advisory/my-projects", group: "Client Portal" },
      { label: "Document Centre", href: "/advisory/document-centre", group: "Client Portal" },
      { label: "Project Deliverables", href: "/advisory/project-deliverables", group: "Client Portal" },
      { label: "Consultation History", href: "/advisory/consultation-history", group: "Client Portal" },
    ],
  },
  {
    num: "10",
    label: "Academy",
    href: "/academy",
    sectionKey: "academy",
    subPages: [
      { label: "Finance Fundamentals", href: "/academy" },
      { label: "Investment Learning", href: "/academy/investment-learning" },
      { label: "Financial Modelling", href: "/academy/financial-modelling" },
      { label: "FP&A Learning", href: "/academy/fpa-learning" },
      { label: "Valuation Learning", href: "/academy/valuation-learning" },
      { label: "Trading Education", href: "/academy/trading-education" },
      { label: "Practical Case Studies", href: "/academy/practical-case-studies" },
      { label: "Financial Glossary", href: "/academy/financial-glossary" },
    ],
  },
];

export const EXTRA_NAV_GROUPS: ExtraNavGroup[] = [
  {
    title: "User Account",
    items: [
      { label: "My Profile", href: "/account/my-profile" },
      { label: "Account Settings", href: "/account/account-settings" },
      { label: "Subscription & Billing", href: "/account/subscription-and-billing" },
      { label: "Connected Accounts", href: "/account/connected-accounts" },
      { label: "Data & Privacy", href: "/account/data-and-privacy" },
      { label: "Notifications Settings", href: "/account/notifications-settings" },
    ],
  },
  {
    title: "Platform Pages",
    items: [
      { label: "About Orbistone", href: "/platform/about-orbistone" },
      { label: "Contact", href: "/platform/contact" },
      { label: "Pricing", href: "/platform/pricing" },
      { label: "Careers", href: "/platform/careers" },
      { label: "Terms & Conditions", href: "/platform/terms-and-conditions" },
      { label: "Privacy Policy", href: "/platform/privacy-policy" },
      { label: "Risk Disclosure", href: "/platform/risk-disclosure" },
      { label: "Data Disclaimer", href: "/platform/data-disclaimer" },
    ],
  },
];
