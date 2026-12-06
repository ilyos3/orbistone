import type { StandardAccountCategory, StatementType } from "./types";

export interface AccountClassification {
  statementType: StatementType;
  category: StandardAccountCategory;
  confidence: "high" | "medium" | "low";
  reason: string;
}

const RULES: Array<{
  pattern: RegExp;
  statementType: StatementType;
  category: StandardAccountCategory;
  confidence: "high" | "medium";
  reason: string;
}> = [
  { pattern: /\b(revenue|sales|turnover|top.?line)\b/i, statementType: "IS", category: "Revenue", confidence: "high", reason: "Matches revenue keyword" },
  { pattern: /\b(cost of goods sold|cogs|cost of sales)\b/i, statementType: "IS", category: "Cost of Goods Sold", confidence: "high", reason: "Matches COGS keyword" },
  { pattern: /\bgross.?profit\b/i, statementType: "IS", category: "Gross Profit", confidence: "high", reason: "Matches gross profit keyword" },
  { pattern: /\b(payroll|salaries|wages|compensation|headcount)\b/i, statementType: "IS", category: "Payroll", confidence: "high", reason: "Matches payroll/compensation" },
  { pattern: /\b(rent|lease)\b/i, statementType: "IS", category: "Rent", confidence: "high", reason: "Matches rent/lease" },
  { pattern: /\b(marketing|advertising|demand.?gen|promo)\b/i, statementType: "IS", category: "Marketing", confidence: "high", reason: "Matches marketing keyword" },
  { pattern: /\b(depreciation|amortization|amortisation|d&a)\b/i, statementType: "IS", category: "Depreciation and Amortization", confidence: "high", reason: "Matches D&A keyword" },
  { pattern: /\bebitda\b/i, statementType: "IS", category: "EBITDA", confidence: "high", reason: "Matches EBITDA" },
  { pattern: /\b(operating.?income|operating.?profit|ebit)\b/i, statementType: "IS", category: "EBIT", confidence: "high", reason: "Matches operating profit/EBIT" },
  { pattern: /\b(interest.?expense|interest)\b/i, statementType: "IS", category: "Interest Expense", confidence: "high", reason: "Matches interest expense" },
  { pattern: /\b(tax|taxes|income.?tax)\b/i, statementType: "IS", category: "Taxes", confidence: "high", reason: "Matches tax expense" },
  { pattern: /\b(net.?income|net.?profit|bottom.?line|earnings)\b/i, statementType: "IS", category: "Net Income", confidence: "high", reason: "Matches net income" },
  { pattern: /\b(opex|operating.?expenses?|sg&a|admin|general.?and.?admin)\b/i, statementType: "IS", category: "Operating Expenses", confidence: "medium", reason: "Matches operating expenses" },

  { pattern: /\bcash\b(?!.*flow)/i, statementType: "BS", category: "Cash", confidence: "high", reason: "Matches cash balance" },
  { pattern: /\b(accounts?.?receivable|receivables|a\/r)\b/i, statementType: "BS", category: "Accounts Receivable", confidence: "high", reason: "Matches accounts receivable" },
  { pattern: /\b(inventory|inventories|stock)\b/i, statementType: "BS", category: "Inventory", confidence: "high", reason: "Matches inventory" },
  { pattern: /\bcurrent.?assets?\b/i, statementType: "BS", category: "Current Assets", confidence: "high", reason: "Matches current assets" },
  { pattern: /\b(non.?current.?assets?|fixed.?assets?|property.?plant|ppe|pp&e)\b/i, statementType: "BS", category: "Non-current Assets", confidence: "high", reason: "Matches non-current/fixed assets" },
  { pattern: /\btotal.?assets?\b/i, statementType: "BS", category: "Total Assets", confidence: "high", reason: "Matches total assets" },
  { pattern: /\b(accounts?.?payable|payables|a\/p)\b/i, statementType: "BS", category: "Accounts Payable", confidence: "high", reason: "Matches accounts payable" },
  { pattern: /\b(short.?term.?debt|current.?debt|notes.?payable)\b/i, statementType: "BS", category: "Short-term Debt", confidence: "high", reason: "Matches short-term debt" },
  { pattern: /\b(long.?term.?debt|bonds.?payable|term.?loan)\b/i, statementType: "BS", category: "Long-term Debt", confidence: "high", reason: "Matches long-term debt" },
  { pattern: /\btotal.?liabilities?\b/i, statementType: "BS", category: "Total Liabilities", confidence: "high", reason: "Matches total liabilities" },
  { pattern: /\b(equity|shareholders?.?equity|stockholders?.?equity|retained.?earnings)\b/i, statementType: "BS", category: "Equity", confidence: "high", reason: "Matches equity" },

  { pattern: /\b(operating.?cash.?flow|cash.?from.?operations|cfo)\b/i, statementType: "CF", category: "Operating Cash Flow", confidence: "high", reason: "Matches operating cash flow" },
  { pattern: /\b(investing.?cash.?flow|cash.?from.?investing|cfi)\b/i, statementType: "CF", category: "Investing Cash Flow", confidence: "high", reason: "Matches investing cash flow" },
  { pattern: /\b(financing.?cash.?flow|cash.?from.?financing|cff)\b/i, statementType: "CF", category: "Financing Cash Flow", confidence: "high", reason: "Matches financing cash flow" },
  { pattern: /\b(capex|capital.?expenditure)\b/i, statementType: "CF", category: "Capital Expenditure", confidence: "high", reason: "Matches capital expenditure" },
  { pattern: /\b(beginning.?cash|opening.?cash)\b/i, statementType: "CF", category: "Beginning Cash", confidence: "high", reason: "Matches beginning cash" },
  { pattern: /\b(ending.?cash|closing.?cash)\b/i, statementType: "CF", category: "Ending Cash", confidence: "high", reason: "Matches ending cash" },
  { pattern: /\b(net.?change.?in.?cash|net.?cash.?flow)\b/i, statementType: "CF", category: "Net Change in Cash", confidence: "high", reason: "Matches net change in cash" },
];

export function classifyAccountName(
  accountName: string,
  hintStatement?: StatementType
): AccountClassification {
  const trimmed = accountName.trim();
  for (const rule of RULES) {
    if (rule.pattern.test(trimmed)) {
      return {
        statementType: hintStatement ?? rule.statementType,
        category: rule.category,
        confidence: rule.confidence,
        reason: rule.reason,
      };
    }
  }

  return {
    statementType: hintStatement ?? "IS",
    category: "Custom",
    confidence: "low",
    reason: "Unrecognized account label — requires manual review or custom mapping",
  };
}
