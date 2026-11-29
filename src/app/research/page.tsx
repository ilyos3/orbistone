import React, { Suspense } from "react";
import { ResearchWorkbench } from "@/components/research/ResearchWorkbench";

export default function ResearchPage() {
  return (
    <Suspense fallback={<div className="h-64 animate-pulse rounded-2xl bg-slate-900/60" />}>
      <ResearchWorkbench />
    </Suspense>
  );
}
