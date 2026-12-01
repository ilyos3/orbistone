import { Suspense } from "react";
import { MarketsExplorer } from "@/components/markets/MarketsExplorer";

export default function MarketsPage() {
  return (
    <Suspense fallback={<div className="p-6 text-xs text-[var(--text-secondary)]">Loading Markets...</div>}>
      <MarketsExplorer />
    </Suspense>
  );
}
