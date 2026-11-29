import { SubpageWorkbench } from "@/components/pages/SubpageWorkbench";

export default async function CatchAllSubpage({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}) {
  const { slug } = await params;
  return <SubpageWorkbench slugPath={slug.join("/")} />;
}
