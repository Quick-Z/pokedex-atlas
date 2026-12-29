import { Card, ProgressBar } from "pixel-retroui";
import { ink, Pixel, TypeMark } from "@/lib/pixels";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { damage, SpeciesList } from "@/lib/catalog";
import {
  type Pokemon,
  pokemon,
  generations,
  generationPath,
  number,
  speciesPath,
  typeLabels,
  typePath,
  types,
  pokemonPixelPath,
} from "@/lib/dex";
import { base, Breadcrumbs, pageMeta, Schema, website } from "@/lib/site";
import { Favorite } from "@/lib/favorites";
import profiles from "@/data/profiles.json";

export const dynamicParams = false;
export const generateStaticParams = () => pokemon.map(({ slug }) => ({ slug }));

const data: Record<number, (typeof profiles)[1]> = profiles;
const bySlug = new Map(pokemon.map((item) => [item.slug, item]));
const stats = ["HP", "攻击", "防御", "特攻", "特防", "速度"];

function profile(slug: string) {
  const item = bySlug.get(slug);
  if (!item) notFound();
  const info = data[item.id];
  const gen = generations[item.generation - 1];
  const typing = item.types.map((t) => typeLabels[t]).join("、") + "属性";
  const total = info.stats.reduce((sum, n) => sum + n, 0);
  const best = Math.max(...info.stats);
  const strongest = stats.filter((_, i) => info.stats[i] === best);
  const highlight =
    strongest.length === stats.length
      ? `六项种族值均为 ${best}。`
      : `${strongest.join("、")}${strongest.length > 1 ? "并列" : ""}最高，为 ${best}。`;
  const title = `${item.zhName}（${item.name}）${number(item.id)} · 宝可梦图鉴`;
  const description = `${item.zhName}是${gen.name}登场的${typing}宝可梦，身高 ${info.height} 米，体重 ${info.weight} 千克。特性为${info.abilities.join("或")}${info.hidden ? "，隐藏特性为" + info.hidden : ""}。种族值合计 ${total}，${highlight}`;
  return { item, info, gen, title, description, total, highlight };
}

export async function generateMetadata({
  params,
}: PageProps<"/pokemon/[slug]">) {
  const { item, title, description } = profile((await params).slug);
  return pageMeta(
    title,
    description,
    speciesPath(item),
    pokemonPixelPath(item),
    item.zhName + " " + item.name,
  );
}

function Matchups({ item }: { item: Pokemon }) {
  const factors = types.map((type) => ({
    type,
    factor: damage(item.types, type),
  }));
  return (
    <Card
      bg="#fffefa"
      borderColor={ink}
      shadowColor={ink}
      className="panel data-block"
    >
      <h2>
        <Pixel name="stone" />
        属性弱点与抗性
      </h2>
      {[[4, 2], [0.5, 0.25], [0]].map((group, i) => {
        const matches = factors
          .filter((f) => group.includes(f.factor))
          .sort((a, b) => b.factor - a.factor);
        return (
          <div className="matchup" key={i}>
            <strong>{["弱点", "抗性", "免疫"][i]}</strong>
            <div>
              {matches.length
                ? matches.map(({ type, factor }) => (
                    <Link
                      prefetch={false}
                      key={type}
                      href={typePath(type)}
                      className={`badge type-${type}`}
                    >
                      <TypeMark type={type} />
                      {typeLabels[type]} ×{factor}
                    </Link>
                  ))
                : "无"}
            </div>
          </div>
        );
      })}
      <p>
        以默认形态受到的招式伤害为准。未列出的属性为 1
        倍，特性、道具和场地效果另计。
      </p>
    </Card>
  );
}

export default async function Page({ params }: PageProps<"/pokemon/[slug]">) {
  const { item, info, gen, title, description, total, highlight } = profile(
    (await params).slug,
  );
  const path = speciesPath(item);
  const children = pokemon.filter((p) => data[p.id].parent === item.id);
  const parent = pokemon[info.parent - 1];
  const related = parent ? [parent, ...children] : children;
  const url = base + path;
  const prev = pokemon[item.id - 2],
    next = pokemon[item.id];
  return (
    <main className="frame">
      <Breadcrumbs
        trail={[
          { name: gen.name, path: generationPath(gen.id) },
          { name: item.zhName, path },
        ]}
      />
      <Schema
        data={[
          {
            "@type": "WebPage",
            "@id": url + "#page",
            url,
            name: title,
            description,
            inLanguage: "zh-CN",
            isPartOf: { "@id": website },
            mainEntity: {
              "@type": "Thing",
              name: item.zhName,
              alternateName: item.name,
              identifier: number(item.id),
              image: base + pokemonPixelPath(item),
              url,
              description,
            },
          },
        ]}
      />
      <article>
        <Card
          className="panel entry-head"
          bg="#fffefa"
          borderColor={ink}
          shadowColor={ink}
        >
          <div className={`entry-visual type-${item.types[0]}`}>
            <Image
              preload
              width={475}
              height={475}
              src={pokemonPixelPath(item)}
              alt={`${item.zhName} ${item.name} 官方立绘`}
              className="pixel-art"
            />
          </div>
          <div className="entry-info">
            <div className="entry-id">
              <span>{number(item.id)}</span>
              <Link href={generationPath(gen.id)} prefetch={false}>
                {gen.name} ·{" "}
                {item.id >= 899 && item.id <= 905 ? "洗翠" : gen.region}
              </Link>
            </div>
            <h1>
              {item.zhName} <span lang="en">{item.name}</span>
            </h1>
            <div className="attributes">
              {item.types.map((type) => (
                <Link
                  prefetch={false}
                  href={typePath(type)}
                  className={`badge type-${type}`}
                  key={type}
                >
                  <TypeMark type={type} />
                  {typeLabels[type]}属性
                </Link>
              ))}
            </div>
            <dl className="vitals">
              <div>
                <dt>分类</dt>
                <dd>{info.genus}</dd>
              </div>
              <div>
                <dt>身高</dt>
                <dd>{info.height} m</dd>
              </div>
              <div>
                <dt>体重</dt>
                <dd>{info.weight} kg</dd>
              </div>
              <div>
                <dt>特性</dt>
                <dd>{info.abilities.join(" / ")}</dd>
              </div>
              <div>
                <dt>隐藏特性</dt>
                <dd>{info.hidden || "无"}</dd>
              </div>
            </dl>
            <Favorite id={item.id} />
          </div>
        </Card>
        <div className="battle">
          <Card
            bg="#fffefa"
            borderColor={ink}
            shadowColor={ink}
            className="panel data-block"
          >
            <h2>
              <Pixel name="layers" />
              种族值 <span>合计 {total}</span>
            </h2>
            {stats.map((name, index) => (
              <div className="stat-line" key={name}>
                <span>{name}</span>
                <strong>{info.stats[index]}</strong>
                <div className="stat-meter" aria-hidden="true">
                  <ProgressBar
                    size="sm"
                    className="meter"
                    borderColor={ink}
                    color={
                      [
                        "#7bcf74",
                        "#ff875c",
                        "#ffdb58",
                        "#82b9ff",
                        "#ba92ee",
                        "#f77a9b",
                      ][index]
                    }
                    progress={(info.stats[index] / 255) * 100}
                  />
                </div>
              </div>
            ))}
            <p>{highlight}</p>
          </Card>
          <Matchups item={item} />
        </div>
        {related.length > 0 && (
          <section className="related">
            <h2>
              <Pixel name="arrow" />
              进化关系
            </h2>
            <p>
              {parent && `进化前为${parent.zhName}。`}
              {children.length > 0 &&
                `后续进化包括${children.map((p) => p.zhName).join("、")}。`}
              部分进化需要特定形态或条件。
            </p>
            <SpeciesList entries={related} />
          </section>
        )}
        <nav className="adjacent" aria-label="按全国编号浏览">
          {prev && (
            <Link href={speciesPath(prev)} prefetch={false} rel="prev">
              ← {number(prev.id)} {prev.zhName}
            </Link>
          )}
          {next && (
            <Link href={speciesPath(next)} prefetch={false} rel="next">
              {next.zhName} {number(next.id)} →
            </Link>
          )}
        </nav>
      </article>
    </main>
  );
}
