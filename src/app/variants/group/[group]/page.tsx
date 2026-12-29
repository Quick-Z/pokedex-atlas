import { notFound } from "next/navigation";
import variants from "@/data/variants.json";
import { pageMeta, Breadcrumbs, Schema, base } from "@/lib/site";
import {
  variantGroups,
  variantGroupPath,
  variantGroupSlug,
} from "@/lib/variants";
import CatalogSearch from "@/app/catalog-search";
const all = variants;
function label(slug: string) {
  const g = variantGroups.find(
    (x) => variantGroupPath(x) === `/variants/group/${slug}/`,
  );
  return g || null;
}
export const dynamicParams = false;
export const generateStaticParams = () =>
  variantGroups.map((g) => ({ group: variantGroupSlug(g) }));
export async function generateMetadata({
  params,
}: PageProps<"/variants/group/[group]">) {
  const slug = (await params).group;
  const g = label(slug);
  if (!g) notFound();
  const e = all.filter((v) => v.group === g);
  return pageMeta(
    `${g}宝可梦图鉴`,
    `收录 ${e.length} 个${g}宝可梦变体，查看普通与异色立绘。`,
    `/variants/group/${slug}/`,
    e[0]?.image,
  );
}
export default async function VariantGroupPage({
  params,
}: PageProps<"/variants/group/[group]">) {
  const slug = (await params).group;
  const g = label(slug);
  if (!g) notFound();
  const e = all.filter((v) => v.group === g);
  return (
    <main className="frame">
      <Breadcrumbs
        trail={[
          { name: "变体图鉴", path: "/variants/" },
          { name: g, path: `/variants/group/${slug}/` },
        ]}
      />
      <Schema
        data={[
          {
            "@type": "CollectionPage",
            url: base + `/variants/group/${slug}/`,
            name: g + "宝可梦图鉴",
            numberOfItems: e.length,
          },
        ]}
      />
      <header className="catalog-heading">
        <div>
          <h1>{g}宝可梦图鉴</h1>
          <p>
            共收录 {e.length}{" "}
            个变体。选择任意卡片查看普通立绘、异色立绘和基础物种信息。
          </p>
        </div>
      </header>
      <CatalogSearch entries={e} kind="variant" />
    </main>
  );
}
