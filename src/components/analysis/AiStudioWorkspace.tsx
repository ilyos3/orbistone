"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Card } from "@/components/ui/Card";
import { DataSourceTag } from "@/components/ui/DataSourceTag";
import { Badge } from "@/components/ui/Badge";

export type AnalystRoleId =
  | "financial-analyst"
  | "investment-researcher"
  | "valuation-analyst"
  | "portfolio-analyst"
  | "fpa-analyst";

interface AnalystRole {
  id: AnalystRoleId;
  title: string;
  badge: string;
  focus: string;
  starterPrompt: string;
  defaultReport: string;
}

const ROLES: AnalystRole[] = [
  {
    id: "financial-analyst",
    title: "Financial Analyst",
    badge: "Core Ratios & Margins",
    focus: "Profitability, liquidity, leverage, and cash conversion diagnostics.",
    starterPrompt:
      "Evaluate operating margin durability, ROIC spread over WACC, and balance sheet leverage.",
    defaultReport:
      "# Financial Analysis Memo\n\n## Key Findings\n- Operating margins remain resilient against input cost shifts.\n- Free cash flow conversion supports reinvestment without excessive debt.\n\n## Assumptions & Limitations\n- Uses sample/demo financial inputs; verify against latest audited filings before investment decisions.",
  },
  {
    id: "investment-researcher",
    title: "Investment Researcher",
    badge: "Thesis & Catalysts",
    focus: "Competitive moat, secular demand drivers, and downside risk factors.",
    starterPrompt:
      "Synthesize bull/bear thesis drivers, key catalysts over 12–24 months, and primary risk factors.",
    defaultReport:
      "# Investment Research Note\n\n## Thesis Summary\n- Core franchise benefits from switching costs and recurring demand.\n- Key watchpoints include competitive pricing pressure and macro rate sensitivity.\n\n## Assumptions & Limitations\n- Illustrative research draft; not personalized investment advice.",
  },
  {
    id: "valuation-analyst",
    title: "Valuation Analyst",
    badge: "DCF & Multiples",
    focus: "Discounted cash flow sensitivity, WACC assumptions, and relative multiples.",
    starterPrompt:
      "Summarize implied intrinsic value across WACC (-100 bps to +100 bps) and terminal growth scenarios.",
    defaultReport:
      "# Valuation & Sensitivity Summary\n\n## DCF & Comps View\n- Intrinsic value is sensitive to discount rate (WACC) and terminal growth assumptions.\n- Cross-check DCF outputs against forward EV/EBITDA and P/E peer multiples.\n\n## Assumptions & Limitations\n- Forecast cash flows are hypothetical model projections subject to input uncertainty.",
  },
  {
    id: "portfolio-analyst",
    title: "Portfolio Analyst",
    badge: "Allocation & Risk",
    focus: "Sector concentration, actual vs. simulated sleeve tracking, and stress shocks.",
    starterPrompt:
      "Review position sizing, sector exposure, and portfolio resilience under rate and market shocks.",
    defaultReport:
      "# Portfolio Risk & Allocation Review\n\n## Exposure & Stress Notes\n- Track Actual and Simulated sleeves separately to avoid conflating live and paper performance.\n- Stress-test equity drawdowns alongside interest rate and FX shifts.\n\n## Assumptions & Limitations\n- Simulated scenarios are hypothetical and do not guarantee future portfolio outcomes.",
  },
  {
    id: "fpa-analyst",
    title: "FP&A Analyst",
    badge: "Budgets & Runway",
    focus: "Departmental budget variance, rolling forecasts, and cash flow planning.",
    starterPrompt:
      "Highlight budget-to-actual variances, OpEx efficiency levers, and cash runway sensitivity.",
    defaultReport:
      "# FP&A Forecast & Variance Brief\n\n## Operating Plan & Runway\n- Monitor quarterly department spend against budget envelopes and forecast revenue growth.\n- Pair working capital discipline with cash flow projections to protect runway.\n\n## Assumptions & Limitations\n- Forecast figures reflect user/demo drivers and require internal finance sign-off.",
  },
];

export function AiStudioWorkspace({
  initialMode = "ai-workspace",
  initialAgent,
}: {
  initialMode?: "ai-workspace" | "reports";
  initialAgent?: string;
}) {
  const resolveRole = (raw?: string): AnalystRoleId => {
    if (!raw) return "financial-analyst";
    const norm = raw.toLowerCase().replace(/[^a-z-]/g, "");
    const found = ROLES.find(
      (r) => r.id === norm || r.title.toLowerCase().replace(/\s+/g, "-") === norm
    );
    return found ? found.id : "financial-analyst";
  };

  const [selectedRoleId, setSelectedRoleId] = useState<AnalystRoleId>(() => resolveRole(initialAgent));
  const [viewMode, setViewMode] = useState<"ai-workspace" | "reports">(initialMode);

  useEffect(() => {
    setViewMode(initialMode);
  }, [initialMode]);

  useEffect(() => {
    if (initialAgent) {
      setSelectedRoleId(resolveRole(initialAgent));
    }
  }, [initialAgent]);

  const activeRole = useMemo(
    () => ROLES.find((r) => r.id === selectedRoleId) ?? ROLES[0],
    [selectedRoleId]
  );

  const [promptText, setPromptText] = useState<string>(activeRole.starterPrompt);
  const [reportMarkdown, setReportMarkdown] = useState<string>(activeRole.defaultReport);
  const [lastUpdated, setLastUpdated] = useState<string>("Ready");

  const handleSelectRole = (role: AnalystRole) => {
    setSelectedRoleId(role.id);
    setPromptText(role.starterPrompt);
    setReportMarkdown(role.defaultReport);
  };

  const handleGenerateDraft = (e: React.FormEvent) => {
    e.preventDefault();
    const timestamp = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    const synthesized = [
      `# ${activeRole.title} — Analytical Output`,
      `**Mode:** ${viewMode === "reports" ? "Report Generator" : "AI Workspace"} · **Source Label:** Sample / Model Inputs`,
      "",
      "## Prompt Addressed",
      `> ${promptText.trim() || activeRole.starterPrompt}`,
      "",
      "## Structured Takeaways",
      `- Primary Focus (${activeRole.badge}): ${activeRole.focus}`,
      "- Cross-verify key numerical assumptions against primary filings, market data, and historical actuals.",
      "",
      "## Assumptions & Limitations",
      "- Outputs are generated from structured analytical templates and sample/hypothetical inputs.",
      "- Not investment, tax, or legal advice; projections remain sensitive to input assumptions.",
    ].join("\n");
    setReportMarkdown(synthesized);
    setLastUpdated(`Draft generated at ${timestamp}`);
  };

  const exportMarkdown = () => {
    const blob = new Blob([reportMarkdown], { type: "text/markdown;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${activeRole.id}-report.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportCsv = () => {
    const lines = reportMarkdown
      .split(/\r?\n/)
      .filter((l) => l.trim().length > 0)
      .map((line, idx) => `${idx + 1},"${activeRole.title}","${line.replaceAll('"', '""')}"`);
    const csv = ["Line,Role,Content", ...lines].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${activeRole.id}-report.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <Card
        title="AI Studio Workspace & Report Generator"
        subtitle="Role-specialized analyst prompts, editable report preview, and Markdown/CSV export"
        action={
          <div className="flex items-center gap-2">
            <DataSourceTag origin="DEMO" label="Sample & Model Context" />
            <div className="flex gap-1 rounded-lg bg-[var(--bg-muted)] p-1 text-xs">
              <button
                type="button"
                onClick={() => setViewMode("ai-workspace")}
                className={`rounded-md px-2.5 py-1 font-semibold transition ${
                  viewMode === "ai-workspace"
                    ? "bg-[#2563EB] text-white"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                AI Workspace
              </button>
              <button
                type="button"
                onClick={() => setViewMode("reports")}
                className={`rounded-md px-2.5 py-1 font-semibold transition ${
                  viewMode === "reports"
                    ? "bg-[#2563EB] text-white"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                Report Generator
              </button>
            </div>
          </div>
        }
      >
        <div className="flex flex-wrap gap-2">
          {ROLES.map((role) => (
            <button
              key={role.id}
              type="button"
              onClick={() => handleSelectRole(role)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                role.id === activeRole.id
                  ? "border-[#2563EB] bg-[#2563EB] text-white"
                  : "border-[var(--border-subtle)] bg-[var(--bg-muted)] text-[var(--text-primary)]"
              }`}
            >
              {role.title}
            </button>
          ))}
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card
          title={`${activeRole.title} Prompt Builder`}
          subtitle={activeRole.focus}
          action={<Badge variant="primary">{activeRole.badge}</Badge>}
        >
          <form onSubmit={handleGenerateDraft} className="space-y-3 text-xs">
            <div>
              <label className="block font-medium">Analyst Instruction / Prompt</label>
              <textarea
                rows={5}
                value={promptText}
                onChange={(e) => setPromptText(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] p-3 font-sans text-xs leading-relaxed"
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <span className="text-[11px] text-[var(--text-secondary)]">{lastUpdated}</span>
              <button
                type="submit"
                className="rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white hover:opacity-95"
              >
                {viewMode === "reports" ? "Generate Report Draft" : "Run Analyst Synthesis"}
              </button>
            </div>
          </form>
        </Card>

        <Card
          title="Editable Report Preview & Export"
          subtitle="Edit draft text directly and export as Markdown (.md) or CSV (.csv)"
          action={
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={exportMarkdown}
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-2.5 py-1 text-xs font-semibold hover:opacity-90"
              >
                Export .MD
              </button>
              <button
                type="button"
                onClick={exportCsv}
                className="rounded-lg bg-[#2563EB] px-2.5 py-1 text-xs font-semibold text-white hover:opacity-95"
              >
                Export .CSV
              </button>
            </div>
          }
        >
          <textarea
            rows={10}
            value={reportMarkdown}
            onChange={(e) => setReportMarkdown(e.target.value)}
            className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] p-3 font-mono text-xs leading-relaxed"
          />
          <p className="mt-2 text-[11px] text-[var(--text-secondary)]">
            Sources: Sample/model parameters · Assumptions: Hypothetical inputs apply · Limitations: Verify against primary filings before decisions.
          </p>
        </Card>
      </div>
    </div>
  );
}
