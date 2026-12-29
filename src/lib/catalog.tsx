import { Card } from "pixel-retroui";
import { ink, Pixel, TypeMark } from "./pixels";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  type Pokemon,
  pokemon,
  types,
  typeName,
  typePath,
  generations,
  generationPath,
  speciesPath,
  number,
  pokemonPixelPath,
} from "./dex";
import { base, Breadcrumbs, Schema, website } from "./site";
import defense from "@/data/defense.json";
import CatalogSearch from "@/app/catalog-search";

const chart: Record<string, Record<string, number>> = defense;
export function damage(types: string[], attack: string) {
  return types.reduce((mult, type) => mult * (chart[type][attack] ?? 1), 1);
}

export function Directory({ current }: { current?: string }) {
  return (
    <nav className="directory" aria-label="图鉴分类">
      <section id="generations">
        <h2>
          <Pixel name="layers" />
          按世代浏览
        </h2>
        <div>
          {generations.map(({ id, name, region }) => (
            <Link
              prefetch={false}
              key={id}
              href={generationPath(id)}
              aria-current={current === generationPath(id) ? "page" : undefined}
            >
              <small>{name}</small>
              {region}
            </Link>
          ))}
        </div>
      </section>
      <section id="types">
        <h2>
          <Pixel name="stone" />
          按属性浏览
        </h2>
        <div>
          {types.map((type) => (
            <Link
              prefetch={false}
              key={type}
              href={typePath(type)}
              className={`type-${type}`}
              aria-current={current === typePath(type) ? "page" : undefined}
            >
              <TypeMark type={type} />
              {typeName(type)}
            </Link>
          ))}
        </div>
      </section>
      <section id="variants">
        <h2>
          <Pixel name="star" />
          变体图鉴
        </h2>
        <p className="directory-copy">
          地区形态、Mega、超极巨化、帽子、伙伴、霸主、性别和特殊外观。
        </p>
        <Link className="pixel-link" href="/variants/" prefetch={false}>
          查看 326 个变体
        </Link>
      </section>
    </nav>
  );
}

export function SpeciesList({ entries }: { entries: Pokemon[] }) {
  return (
    <ul className="species-list">
      {entries.map((item) => (
        <li key={item.id}>
          <Link href={speciesPath(item)} prefetch={false}>
            <Card
              className={`panel mini-card type-${item.types[0]}`}
              bg="#fffefa"
              borderColor={ink}
              shadowColor={ink}
            >
              <div className="mini-art">
                <Image
                  width={112}
                  height={112}
                  loading="lazy"
                  decoding="async"
                  src={pokemonPixelPath(item)}
                  alt={item.zhName}
                  className="pixel-art"
                />
              </div>
              <span>
                <small>{number(item.id)}</small>
                <strong>{item.zhName}</strong>
                <span lang="en">{item.name}</span>
              </span>
            </Card>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function byGen(id: string) {
  const gen = generations.find((g) => String(g.id) === id);
  if (!gen) notFound();
  const entries = pokemon.filter((item) => item.generation === gen.id);
  const start = entries[0],
    end = entries[entries.length - 1];
  return {
    path: generationPath(gen.id),
    title:
      gen.name + "宝可梦图鉴 · " + (gen.id === 8 ? "伽勒尔与洗翠" : gen.region),
    description: `从${start.zhName}（${number(start.id)}）到${end.zhName}（${number(end.id)}），${gen.name}共新增 ${entries.length} 只宝可梦。按全国图鉴编号查看中英文名、属性、特性和种族值。`,
    entries,
  };
}

export function byType(key: string) {
  if (!types.includes(key)) notFound();
  const entries = pokemon.filter((item) => item.types.includes(key));
  const pure = entries.filter((item) => item.types.length === 1).length;
  const weak = types
    .filter((type) => damage([key], type) > 1)
    .map((type) => typeName(type));
  return {
    path: typePath(key),
    title: typeName(key) + "宝可梦图鉴",
    description: `全国图鉴收录 ${entries.length} 只${typeName(key)}宝可梦，其中 ${pure} 只为单属性，${entries.length - pure} 只为双属性。仅考虑属性相克时，单一${typeName(key)}的弱点是${weak.join("、")}。`,
    entries,
  };
}

export function Catalog({
  path,
  title,
  description,
  entries,
}: ReturnType<typeof byGen>) {
  const url = base + path;
  return (
    <main className="frame">
      <Breadcrumbs trail={[{ name: title, path }]} />
      <Schema
        data={[
          {
            "@type": "CollectionPage",
            url,
            name: title,
            description,
            inLanguage: "zh-CN",
            isPartOf: { "@id": website },
            mainEntity: {
              "@type": "ItemList",
              numberOfItems: entries.length,
              itemListElement: entries.map((item, i) => ({
                "@type": "ListItem",
                position: i + 1,
                name: item.zhName,
                url: base + speciesPath(item),
              })),
            },
          },
        ]}
      />
      <header className="catalog-heading">
        <div>
          <h1>
            {title.split(" · ")[0]}
            {title.includes(" · ") && <span> · {title.split(" · ")[1]}</span>}
          </h1>
          <p>{description}</p>
        </div>
        <Link prefetch={false} href="/#dex" className="pixel-link">
          <Pixel name="search" size={16} /> 搜索全国图鉴
        </Link>
      </header>
      <CatalogSearch entries={entries} kind="species" />
      <Directory current={path} />
    </main>
  );
}
