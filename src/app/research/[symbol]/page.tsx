import { ResearchWorkbench } from "@/components/research/ResearchWorkbench";

interface ResearchSymbolPageProps {
  params: Promise<{ symbol: string }>;
}

export default async function ResearchSymbolPage({
  params,
}: ResearchSymbolPageProps) {
  const { symbol } = await params;
  return <ResearchWorkbench initialSymbol={symbol} />;
}
