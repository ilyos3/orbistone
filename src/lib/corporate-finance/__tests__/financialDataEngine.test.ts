import assert from "node:assert/strict";
import {
  createDemoDataset,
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

const demo = createDemoDataset();
assert.ok(demo.rows.length > 0);
console.log("All financialDataEngine unit assertions passed.");
