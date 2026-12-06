import { test, expect } from "@playwright/test";

test("upload CSV -> validate -> view charts -> save note -> open Budgeting and see active dataset", async ({ page }) => {
  await page.goto("/corporate-finance/financial-data");

  const csvContent = [
    "Period,Statement,Line Item,Amount,Currency,Unit",
    "2024-Q1,IS,Revenue,1000,USD,thousands",
    "2024-Q1,IS,COGS,400,USD,thousands",
    "2024-Q1,IS,Gross Profit,600,USD,thousands",
    "2024-Q1,IS,Net Income,250,USD,thousands",
    "2024-Q2,IS,Revenue,1200,USD,thousands",
    "2024-Q2,IS,COGS,480,USD,thousands",
    "2024-Q2,IS,Gross Profit,720,USD,thousands",
    "2024-Q2,IS,Net Income,310,USD,thousands",
  ].join("\n");

  const input = page.locator('input[type="file"]');
  await input.setInputFiles({
    name: "q1-q2-statements.csv",
    mimeType: "text/csv",
    buffer: Buffer.from(csvContent, "utf-8"),
  });

  await expect(page.getByText(/Validation & Statement Reconciliation/i)).toBeVisible();
  await expect(page.getByText(/Trend Analytics & Traceable Metrics/i)).toBeVisible();

  await page.getByRole("button", { name: /^Notes/i }).click();
  await page.getByLabel("Note text").fill("Verified Q1 to Q2 gross margin progression.");
  await page.getByRole("button", { name: /Save Note/i }).click();
  await expect(page.getByText("Verified Q1 to Q2 gross margin progression.")).toBeVisible();

  await page.getByRole("link", { name: /Budgeting/i }).first().click();
  await expect(page.getByText(/Active Financial Dataset:/i)).toBeVisible();
  await expect(page.getByText(/q1-q2-statements/i)).toBeVisible();
});
