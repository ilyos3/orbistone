import { Suspense } from "react";
import { ValuationSuite } from "@/components/analysis/ValuationSuite";
import { AiStudioWorkspace } from "@/components/analysis/AiStudioWorkspace";

interface AnalysisPageProps {
  searchParams: Promise<{ mode?: string; agent?: string }>;
}

async function AnalysisContent({ searchParams }: AnalysisPageProps) {
  const params = await searchParams;
  const mode = params?.mode;
  const agent = params?.agent;

  if (mode === "ai-workspace" || mode === "reports" || Boolean(agent)) {
    return (
      <div className="space-y-8">
        <AiStudioWorkspace
          initialMode={mode === "reports" ? "reports" : "ai-workspace"}
          initialAgent={agent}
        />
        <ValuationSuite />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <ValuationSuite />
      <AiStudioWorkspace initialMode="ai-workspace" />
    </div>
  );
}

export default function AnalysisPage({ searchParams }: AnalysisPageProps) {
  return (
    <Suspense fallback={<div className="p-6 text-xs text-[var(--text-secondary)]">Loading Analysis...</div>}>
      <AnalysisContent searchParams={searchParams} />
    </Suspense>
  );
}
