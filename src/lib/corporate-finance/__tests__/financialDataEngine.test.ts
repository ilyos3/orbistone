import assert from "node:assert/strict";
import {
  applyAiCommandToRows,
  createDemoDataset,
  extractLinesFromPdfText,
  normalizeMessyMatrixToRows,
  parseCsvText,
  parseFinancialNumber,
  runValidationAndReconciliation,
  transformMappedRows,
} from "../financialDataEngine";

assert.equal(parseFinancialNumber("(1,250.50)").value, -1250.5);
assert.equal(parseFinancialNumber("$12,340").value, 12340);
assert.equal(parseFinancialNumber("15%").value, 0.15);
assert.equal(parseFinancialNumber("invalid").value, null);

const csv = [
  "Period,Statement,Line Item,Amount,Currency,Unit",
  "2024-Q1,IS,Revenue,1000,USD,thousands",
  "2024-Q1,IS,COGS,400,USD,thousands",
  "2024-Q1,IS,Gross Profit,600,USD,thousands",
  "2024-Q1,IS,Net Income,200,USD,thousands",
  "2024-Q1,CF,Net Income,200,USD,thousands",
  "2024-Q1,CF,Ending Cash,500,USD,thousands",
  "2024-Q1,BS,Cash,500,USD,thousands",
  "2024-Q1,BS,Total Assets,500,USD,thousands",
  "2024-Q1,BS,Total Equity,500,USD,thousands",
].join("\n");

const parsed = parseCsvText(csv);
assert.equal(parsed.rows.length, 9);

const { rows } = transformMappedRows({
  rawRows: parsed.rows,
  mapping: { period: "Period", statement: "Statement", lineItem: "Line Item", amount: "Amount" },
  targetCurrency: "USD",
  targetUnit: "thousands",
});
const report = runValidationAndReconciliation(rows, []);
assert.equal(report.errorsCount, 0);
assert.ok(report.score >= 80);

// Wide multi-period matrix test (like messy Excel sheets)
const wideNormalized = normalizeMessyMatrixToRows(
  [
    ["Company Summary", "", ""],
    ["Line Item", "2024", "2025"],
    ["Revenue", "1000", "1200"],
    ["Total Assets", "2500", "2900"],
  ],
  "IS_BS",
  "USD",
  "thousands"
);
assert.equal(wideNormalized.rows.length, 4);

// Multi-column PDF line extraction test
const pdfExtracted = extractLinesFromPdfText(
  [
    "Page 1 of 2",
    "Consolidated Statements of Operations",
    "Line Item 2024 2025",
    "Revenue 500 625",
    "Net Income 110 145",
  ].join("\n")
);
assert.equal(pdfExtracted.rows.length, 4);
assert.equal(pdfExtracted.rows[0].Period, "2024");
assert.equal(pdfExtracted.rows[1].Period, "2025");

// AI deterministic mutation test
const mutated = applyAiCommandToRows(rows, "Cut all expenses by 10%");
assert.ok(mutated.changedCount > 0);

const demo = createDemoDataset();
assert.ok(demo.rows.length > 0);
console.log("All financialDataEngine unit assertions passed.");
