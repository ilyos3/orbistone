import { InsightsFeed } from "@/components/insights/InsightsFeed";

interface InsightArticlePageProps {
  params: Promise<{ slug: string }>;
}

export default async function InsightArticlePage({
  params,
}: InsightArticlePageProps) {
  const { slug } = await params;
  return <InsightsFeed slug={slug} />;
}
