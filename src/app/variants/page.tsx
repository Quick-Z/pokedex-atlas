import Link from "next/link";
import type { Metadata } from "next";
import variants from "@/data/variants.json";
import { variantGroups, variantGroupPath } from "@/lib/variants";
import CatalogSearch from "@/app/catalog-search";
import { pageMeta, Breadcrumbs, Schema, base } from "@/lib/site";

export const metadata: Metadata = pageMeta(
  "宝可梦变体图鉴 · 地区形态、Mega 与超极巨化",
  "收录地区形态、Mega 进化、超极巨化、霸主、帽子、伙伴、性别和特殊外观等宝可梦变体。",
  "/variants/",
);

export default function VariantsPage() {
  return (
    <main className="frame variant-index">
      <Breadcrumbs trail={[{ name: "变体图鉴", path: "/variants/" }]} />
      <Schema
        data={[
          {
            "@type": "CollectionPage",
            url: base + "/variants/",
            name: "宝可梦变体图鉴",
            numberOfItems: variants.length,
            description: String(metadata.description),
            mainEntity: {
              "@type": "ItemList",
              itemListElement: variants.map((v, i) => ({
                "@type": "ListItem",
                position: i + 1,
                name: v.zhName,
                url: base + `/variants/${v.slug}/`,
              })),
            },
          },
        ]}
      />
      <header className="catalog-heading">
        <div>
          <h1>宝可梦变体图鉴</h1>
          <p>
            收录 {variants.length}{" "}
            个非默认变体，包含地区形态、Mega、超极巨化、帽子、伙伴、霸主、性别差异和其他特殊外观。
          </p>
        </div>
        <Link className="pixel-link" href="/#dex" prefetch={false}>
          返回全国图鉴
        </Link>
      </header>
      <nav className="variant-groups" aria-label="变体类型">
        {variantGroups.map((g) => (
          <Link key={g} href={variantGroupPath(g)} prefetch={false}>
            {g} <small>{variants.filter((v) => v.group === g).length}</small>
          </Link>
        ))}
      </nav>
      <CatalogSearch entries={variants} kind="variant" />
    </main>
  );
}
