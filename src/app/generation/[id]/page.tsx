import { byGen, Catalog } from "@/lib/catalog";
import { generations } from "@/lib/dex";
import { pageMeta } from "@/lib/site";

export const dynamicParams = false;
export const generateStaticParams = () =>
  generations.map((g) => ({ id: String(g.id) }));

export async function generateMetadata({
  params,
}: PageProps<"/generation/[id]">) {
  const { title, description, path, entries } = byGen((await params).id);
  return pageMeta(
    title,
    description,
    path,
    entries[0].image,
    entries[0].zhName,
  );
}

export default async function Page({ params }: PageProps<"/generation/[id]">) {
  return <Catalog {...byGen((await params).id)} />;
}
