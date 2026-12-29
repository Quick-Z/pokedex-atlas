"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { Button, Card, Input } from "pixel-retroui";
import {
  type Pokemon,
  type Variant,
  speciesPath,
  variantPath,
  pokemonPixelPath,
  variantPixelPath,
} from "@/lib/dex";
import { ink, Pixel, TypeMark } from "@/lib/pixels";
import { typeLabels } from "@/lib/dex";

type Entry = Pokemon | Variant;
type Props = { entries: Entry[]; kind: "species" | "variant" };
const isVariant = (item: Entry): item is Variant => "baseId" in item;

function entryPath(item: Entry) {
  return isVariant(item) ? variantPath(item) : speciesPath(item);
}
function entryImage(item: Entry) {
  return isVariant(item) ? variantPixelPath(item) : pokemonPixelPath(item);
}
function searchText(item: Entry) {
  return [
    item.id,
    item.name,
    item.zhName,
    item.slug,
    isVariant(item)
      ? item.group + " " + item.baseName
      : item.types.map((t) => typeLabels[t]).join(" "),
  ]
    .join(" ")
    .toLowerCase();
}

export default function CatalogSearch({ entries, kind }: Props) {
  const [query, setQuery] = useState("");
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const focus = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        ref.current?.querySelector("input")?.focus();
      }
    };
    window.addEventListener("keydown", focus);
    return () => window.removeEventListener("keydown", focus);
  }, []);
  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase().replace(/^#/, "");
    return term
      ? entries.filter((item) => searchText(item).includes(term))
      : entries;
  }, [entries, query]);
  return (
    <section className="catalog-search" aria-label="分类页搜索">
      <div className="catalog-search-bar">
        <Pixel name="search" size={20} />
        <div ref={ref} className="catalog-input-wrap">
          <Input
            className="catalog-input"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={
              kind === "variant"
                ? "搜索变体、基础物种、英文名或编号…"
                : "搜索当前分类中的宝可梦…"
            }
            aria-label="搜索当前分类"
            borderColor={ink}
            bg="#fffefa"
            textColor={ink}
          />
        </div>
        {!query && <kbd>⌘ K</kbd>}
        {query && (
          <Button
            className="pixel-button search-clear"
            borderColor={ink}
            bg="#fffefa"
            onClick={() => setQuery("")}
            aria-label="清除分类搜索"
          >
            <Pixel name="close" size={15} />
          </Button>
        )}
      </div>
      <div className="catalog-search-meta" aria-live="polite">
        <strong>{filtered.length.toLocaleString("zh-CN")}</strong>
        <span> / {entries.length.toLocaleString("zh-CN")} 个结果</span>
        {query && <em>正在筛选“{query}”</em>}
      </div>
      {filtered.length ? (
        <ul className="species-list catalog-search-results">
          {filtered.map((item) => (
            <li key={item.id}>
              <Link href={entryPath(item)} prefetch={false}>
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
                      src={entryImage(item)}
                      alt={item.zhName}
                      className="pixel-art"
                    />
                  </div>
                  <span>
                    <small>
                      #{String(item.id).padStart(isVariant(item) ? 5 : 4, "0")}
                    </small>
                    <strong>{item.zhName}</strong>
                    <span lang="en">{item.name}</span>
                    {isVariant(item) && (
                      <small className="variant-kind">
                        <TypeMark type={item.types[0]} />
                        {item.group}
                      </small>
                    )}
                  </span>
                </Card>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <Card
          className="panel catalog-empty"
          bg="#fffefa"
          borderColor={ink}
          shadowColor={ink}
        >
          <Pixel name="search" size={34} />
          <h3>没有找到匹配项</h3>
          <p>试试中文名、英文名、编号或形态名称。</p>
          <Button
            className="pixel-button"
            bg="#ffdb57"
            borderColor={ink}
            onClick={() => setQuery("")}
          >
            显示全部
          </Button>
        </Card>
      )}
    </section>
  );
}
