"use client";

import React, { useMemo, useState } from "react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { SEED_PROJECTS } from "@/data/seedProjects";
import type { FinanceProjectCategory } from "@/types/content";

const PROJECT_FILTERS: ("All" | FinanceProjectCategory)[] = [
  "All",
  "Financial Modelling",
  "Three-Statement Model",
  "DCF Valuation",
  "FP&A",
  "Excel",
  "Power BI",
  "Tableau",
  "Valuation Reports",
];

export function ProjectsShowcase() {
  const [selectedCategory, setSelectedCategory] = useState<
    "All" | FinanceProjectCategory
  >("All");

  const filteredProjects = useMemo(() => {
    if (selectedCategory === "All") return SEED_PROJECTS;
    return SEED_PROJECTS.filter((p) => p.category === selectedCategory);
  }, [selectedCategory]);

  return (
    <div className="space-y-6">
      <Card
        title="Financial Modeling & Analytics Portfolio"
        subtitle="Structured financial models, valuation case studies, FP&A workbooks, and BI dashboards"
      >
        <div className="flex flex-wrap gap-1.5">
          {PROJECT_FILTERS.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                selectedCategory === cat
                  ? "bg-[var(--muted)] text-[var(--foreground)]"
                  : "bg-[var(--muted)] text-[var(--foreground)] hover:bg-[var(--muted)]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {filteredProjects.map((proj) => (
          <Card
            key={proj.id}
            title={proj.title}
            subtitle={`${proj.subjectEntity} · ${proj.periodLabel}`}
            action={
              <Badge
                variant={proj.status === "Completed" ? "positive" : "warning"}
              >
                {proj.status}
              </Badge>
            }
          >
            <div className="space-y-4">
              <p className="text-xs leading-relaxed text-[var(--foreground)]">
                {proj.summary}
              </p>

              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  Key Takeaways &amp; Methodology
                </p>
                <ul className="mt-2 space-y-1.5 text-xs text-[var(--foreground)]">
                  {proj.keyTakeaways.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-600" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 border-t border-slate-100 pt-3">
                <Badge variant="primary">{proj.category}</Badge>
                {proj.tools.map((tool) => (
                  <Badge key={tool} variant="neutral">
                    {tool}
                  </Badge>
                ))}
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
