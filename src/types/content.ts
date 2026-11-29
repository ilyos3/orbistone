export type InsightCategory =
  | "Financial Education"
  | "Research Articles"
  | "Investment Perspectives"
  | "Economic Analysis";

export interface InsightArticle {
  slug: string;
  title: string;
  subtitle: string;
  category: InsightCategory;
  author: string;
  publishedAt: string;
  readTimeMinutes: number;
  tags: string[];
  summary: string;
  bodyParagraphs: string[];
}

export type FinanceProjectCategory =
  | "Financial Modelling"
  | "Three-Statement Model"
  | "DCF Valuation"
  | "FP&A"
  | "Excel"
  | "Power BI"
  | "Tableau"
  | "Valuation Reports";

export interface FinanceProjectItem {
  id: string;
  title: string;
  category: FinanceProjectCategory;
  status: "Completed" | "In Progress";
  periodLabel: string;
  subjectEntity: string;
  summary: string;
  keyTakeaways: string[];
  tools: string[];
  deliverableNote?: string;
}
