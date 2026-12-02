"use client";

import { ProvenanceBadge } from "@/components/ui/state-primitives";

import React, { useMemo, useState } from "react";
import { OrbistoneNav } from "@/components/layout/OrbistoneNav";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Search } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { SEED_INSIGHTS } from "@/data/seedInsights";
import type { InsightArticle, InsightCategory } from "@/types/content";

const CATEGORIES: ("All" | InsightCategory)[] = [
  "All",
  "Financial Education",
  "Research Articles",
  "Investment Perspectives",
  "Economic Analysis",
];

interface InsightsFeedProps {
  slug?: string;
}

export function InsightsFeed({ slug }: InsightsFeedProps) {
  const [selectedCategory, setSelectedCategory] = useState<"All" | InsightCategory>("All");
  const [query, setQuery] = useState("");

  const activeArticle: InsightArticle | undefined = useMemo(() => {
    if (!slug) return undefined;
    return SEED_INSIGHTS.find((a) => a.slug === slug);
  }, [slug]);

  const filteredArticles = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SEED_INSIGHTS.filter((a) => {
      const matchesCat =
        selectedCategory === "All" || a.category === selectedCategory;
      const matchesQ =
        !q ||
        a.title.toLowerCase().includes(q) ||
        a.summary.toLowerCase().includes(q) ||
        a.tags.some((t) => t.toLowerCase().includes(q));
      return matchesCat && matchesQ;
    });
  }, [selectedCategory, query]);

  if (slug && activeArticle) {
    return (
      <div className="mx-auto max-w-3xl space-y-6">
<div>
          <Link
            href="/insights"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-700 hover:text-blue-800"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Insights
          </Link>
        </div>

        <Card
          title={activeArticle.title}
          subtitle={`${activeArticle.author} · ${activeArticle.publishedAt} · ${activeArticle.readTimeMinutes} min read`}
          action={<Badge variant="primary">{activeArticle.category}</Badge>}
        >
          <p className="text-sm font-medium text-[var(--foreground)]">
            {activeArticle.subtitle}
          </p>

          <div className="mt-4 flex flex-wrap gap-1.5">
            {activeArticle.tags.map((tag) => (
              <Badge key={tag} variant="neutral">
                {tag}
              </Badge>
            ))}
          </div>

          <div className="mt-6 space-y-4 border-t border-slate-100 pt-5 text-sm leading-relaxed text-[var(--foreground)]">
            {activeArticle.bodyParagraphs.map((para, idx) => (
              <p key={idx}>{para}</p>
            ))}
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Card
        title="Research Articles, Education & Perspectives"
        subtitle="Filter by editorial category or search topics, valuation frameworks, and macro themes"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {CATEGORIES.map((cat) => (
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

          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute top-2.5 left-3 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search articles or tags..."
              className="w-full rounded-lg border border-[var(--border)] bg-[var(--muted)] py-1.5 pr-3 pl-8 text-xs text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:border-blue-500 focus:bg-[var(--card)] focus:outline-none"
            />
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filteredArticles.map((article) => (
          <Card
            key={article.slug}
            title={article.title}
            subtitle={`${article.publishedAt} · ${article.readTimeMinutes} min read`}
            action={<Badge variant="primary">{article.category}</Badge>}
            className="flex flex-col justify-between"
          >
            <div className="space-y-3">
              <p className="text-xs leading-relaxed text-[var(--muted-foreground)]">
                {article.summary}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {article.tags.map((tag) => (
                  <Badge key={tag} variant="neutral">
                    {tag}
                  </Badge>
                ))}
              </div>
              <div className="pt-2">
                <Link
                  href={`/insights/${article.slug}`}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:text-blue-800"
                >
                  Read Article <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
