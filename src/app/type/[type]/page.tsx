import { byType, Catalog } from "@/lib/catalog";
import { types } from "@/lib/dex";
import { pageMeta } from "@/lib/site";

export const dynamicParams = false;
export const generateStaticParams = () => types.map((type) => ({ type }));

export async function generateMetadata({ params }: PageProps<"/type/[type]">) {
  const { title, description, path, entries } = byType((await params).type);
  return pageMeta(
    title,
    description,
    path,
    entries[0].image,
    entries[0].zhName,
  );
}

export default async function Page({ params }: PageProps<"/type/[type]">) {
  return <Catalog {...byType((await params).type)} />;
}
