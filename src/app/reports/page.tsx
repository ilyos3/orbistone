"use client";

import React, { useEffect, useState } from "react";
import { FileText, Plus } from "lucide-react";
import { createReport, fetchReports, type ReportItem } from "@/lib/client/orbistoneApi";

export default function ReportsPage() {
  const [reports, setReports] = useState<ReportItem[]>([]);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<"research" | "portfolio" | "corporate_finance" | "ai_studio">("research");
  const [summary, setSummary] = useState("");

  useEffect(() => {
    fetchReports().then(setReports);
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const created = await createReport({ title: title.trim(), category, summary: summary.trim() });
    if (created) {
      setReports((prev) => [created, ...prev]);
      setTitle("");
      setSummary("");
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-6">
      <div className="border-b border-[var(--border-subtle)] pb-4">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-500">
          <FileText className="h-4 w-4" />
          ORBISTONE Reports
        </div>
        <h1 className="mt-1 text-2xl font-bold text-[var(--text-primary)]">
          Saved Financial & Valuation Reports
        </h1>
      </div>

      <form
        onSubmit={handleCreate}
        className="grid gap-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 md:grid-cols-4"
      >
        <input
          type="text"
          placeholder="Report title..."
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--text-primary)] md:col-span-2"
        />
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value as typeof category)}
          className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--text-primary)]"
        >
          <option value="research">Equity Research</option>
          <option value="portfolio">Portfolio Review</option>
          <option value="corporate_finance">Corporate FP&A</option>
          <option value="ai_studio">AI Studio Brief</option>
        </select>
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-500"
        >
          <Plus className="h-4 w-4" />
          Save Report
        </button>
      </form>

      <div className="space-y-3">
        {reports.map((r) => (
          <div
            key={r.id}
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4"
          >
            <div>
              <h2 className="text-sm font-semibold text-[var(--text-primary)]">{r.title}</h2>
              <p className="text-xs text-[var(--text-secondary)]">
                Category: {r.category} • {new Date(r.createdAt).toLocaleDateString()}
              </p>
            </div>
            <span className="rounded bg-amber-500/15 px-2.5 py-1 text-xs font-medium text-amber-400">
              {r.dataOrigin}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
