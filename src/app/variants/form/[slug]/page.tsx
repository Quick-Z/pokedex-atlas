import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import variants from "@/data/variants.json";
import {
  pokemon,
  type Variant,
  variantPath,
  variantPixelPath,
  speciesPath,
} from "@/lib/dex";
import { pageMeta, Breadcrumbs, Schema, base } from "@/lib/site";
import { Card } from "pixel-retroui";
import { ink, Badges, Pixel } from "@/lib/pixels";

const all = variants as Variant[];
function get(slug: string) {
  const item = all.find((v) => v.slug === slug);
  if (!item) notFound();
  const baseItem = pokemon.find((p) => p.id === item.baseId)!;
  return { item, baseItem };
}
export const dynamicParams = false;
export const generateStaticParams = () => all.map((v) => ({ slug: v.slug }));
export async function generateMetadata({
  params,
}: PageProps<"/variants/form/[slug]">) {
  const { item } = get((await params).slug);
  return pageMeta(
    `${item.zhName}（${item.name}）· 宝可梦变体图鉴`,
    `${item.baseName}的${item.group}（${item.name}）。查看普通与异色官方立绘，并返回${item.baseName}基础物种图鉴。`,
    variantPath(item),
    variantPixelPath(item),
    item.zhName,
  );
}
export default async function VariantPage({
  params,
}: PageProps<"/variants/form/[slug]">) {
  const { item, baseItem } = get((await params).slug);
  const url = base + variantPath(item);
  return (
    <main className="frame variant-page">
      <Breadcrumbs
        trail={[
          { name: "变体图鉴", path: "/variants/" },
          { name: item.zhName, path: variantPath(item) },
        ]}
      />
      <Schema
        data={[
          {
            "@type": "WebPage",
            url,
            name: item.zhName,
            description: `${item.baseName}的${item.group}`,
            mainEntity: {
              "@type": "Thing",
              name: item.zhName,
              alternateName: item.name,
              image: [
                base + variantPixelPath(item),
                base + variantPixelPath(item, true),
              ],
              url,
            },
          },
        ]}
      />
      <Card
        className="panel variant-hero"
        bg="#fffefa"
        borderColor={ink}
        shadowColor={ink}
      >
        <div className="variant-visuals">
          <figure>
            <Image
              width={475}
              height={475}
              preload
              src={variantPixelPath(item)}
              alt={item.zhName + " 官方立绘"}
              className="pixel-art"
            />
            <figcaption>普通</figcaption>
          </figure>
          <figure>
            <Image
              width={475}
              height={475}
              src={variantPixelPath(item, true)}
              alt={item.zhName + " 异色立绘"}
              className="pixel-art"
            />
            <figcaption>异色</figcaption>
          </figure>
        </div>
        <div className="variant-summary">
          <span className="serial">
            FORM #{String(item.id).padStart(5, "0")}
          </span>
          <h1>{item.zhName}</h1>
          <p lang="en">{item.name}</p>
          <div className="variant-tag">
            <Pixel name={item.isMega ? "star" : "layers"} />
            {item.group}
          </div>
          <p>
            这是{" "}
            <Link href={speciesPath(baseItem)} prefetch={false}>
              {baseItem.zhName}（{baseItem.name}）
            </Link>{" "}
            的非默认变体。
            {item.isBattleOnly
              ? "该变体主要在战斗或特殊玩法中出现。"
              : "该变体可在对应作品形态中查看。"}
          </p>
          <Badges list={item.types} />
          <Link
            className="pixel-link"
            href={speciesPath(baseItem)}
            prefetch={false}
          >
            查看基础物种图鉴 <Pixel name="arrow" />
          </Link>
        </div>
      </Card>
      <div className="variant-facts">
        <Card
          className="panel"
          bg="#fffefa"
          borderColor={ink}
          shadowColor={ink}
        >
          <h2>
            <Pixel name="layers" />
            变体信息
          </h2>
          <dl>
            <div>
              <dt>基础物种</dt>
              <dd>{baseItem.zhName}</dd>
            </div>
            <div>
              <dt>形态类别</dt>
              <dd>{item.group}</dd>
            </div>
            <div>
              <dt>地区/作品</dt>
              <dd>
                第 {item.generation} 世代 ·{" "}
                {item.generation === 8 ? "伽勒尔与洗翠" : "对应作品形态"}
              </dd>
            </div>
            <div>
              <dt>全国编号</dt>
              <dd>#{String(item.baseId).padStart(4, "0")}</dd>
            </div>
          </dl>
        </Card>
        <Card
          className="panel"
          bg="#fffefa"
          borderColor={ink}
          shadowColor={ink}
        >
          <h2>
            <Pixel name="star" />
            继续浏览
          </h2>
          <p>变体图鉴也支持通过类型分类继续探索。</p>
          <Link className="pixel-link" href="/variants/" prefetch={false}>
            返回全部变体
          </Link>
        </Card>
      </div>
    </main>
  );
}
