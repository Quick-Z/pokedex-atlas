"use client";
import Image from "next/image";
import Link from "next/link";
import dynamic from "next/dynamic";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { Button, Card, Input } from "pixel-retroui";
import {
  type Pokemon,
  pokemon,
  types,
  generations,
  typeLabels,
  number,
  speciesPath,
  generationPath,
  typePath,
  pokemonPixelPath,
} from "@/lib/dex";
import { useFavorites } from "@/lib/favorites";
import { Badges, Pixel, TypeMark, ink } from "@/lib/pixels";
import { Dialog } from "@/lib/dialog";

const QuickView = dynamic(() => import("./quick-view"), {
  loading: () => <p className="loading">读取档案中…</p>,
});
const batch = 24;

function results({
  query,
  generation,
  type,
  sort,
}: {
  query: string;
  generation: string;
  type: string;
  sort: string;
}) {
  const term = query.trim().toLowerCase();
  const id = /^#?\d+$/.test(term) ? Number(term.replace("#", "")) : null;
  const attribute = types.find(
    (t) => t === term || typeLabels[t] === term.replace(/属性$/, ""),
  );
  const list = pokemon.filter((item) => {
    if (generation && item.generation !== Number(generation)) return false;
    if (type && !item.types.includes(type)) return false;
    if (!term) return true;
    if (id !== null) return item.id === id;
    if (attribute) return item.types.includes(attribute);
    return [item.zhName, item.name, item.slug].some((value) =>
      value.toLowerCase().includes(term),
    );
  });
  if (sort === "name") list.sort((a, b) => a.name.localeCompare(b.name, "en"));
  if (sort === "desc") list.reverse();
  return list;
}

function Entry({
  item,
  saved,
  onFavorite,
  preview,
  index,
}: {
  item: Pokemon;
  saved: boolean;
  onFavorite: () => void;
  preview: () => void;
  index: number;
}) {
  return (
    <Card
      bg="#fffefa"
      borderColor={ink}
      shadowColor={ink}
      className={`panel dex-card type-${item.types[0]}`}
      style={{ "--card-index": index } as CSSProperties}
    >
      <article>
        <div className="stage">
          <span className="serial">{number(item.id)}</span>
          <button
            className="heart"
            aria-label={(saved ? "取消收藏" : "收藏") + item.zhName}
            aria-pressed={saved}
            onClick={onFavorite}
          >
            <Pixel name="heart" size={21} filled={saved} />
          </button>
          <button
            onClick={preview}
            className="preview"
            aria-label={`预览${item.zhName}档案`}
            aria-haspopup="dialog"
          >
            <Image
              width={180}
              height={180}
              loading="lazy"
              decoding="async"
              className="artwork pixel-art"
              src={pokemonPixelPath(item)}
              alt={item.zhName + " " + item.name}
            />
          </button>
        </div>
        <div className="card-copy">
          <Link href={speciesPath(item)} prefetch={false} className="names">
            <h3>{item.zhName}</h3>
            <span lang="en">{item.name}</span>
          </Link>
          <Badges list={item.types} />
        </div>
      </article>
    </Card>
  );
}

const defaults = { query: "", generation: "", type: "", sort: "asc" };

export default function Explorer() {
  const [filters, setFilters] = useState(defaults);
  const { query, generation, type, sort } = filters;
  const [listMode, setListMode] = useState(false);
  const [limit, setLimit] = useState(batch);
  const [selected, setSelected] = useState<number | null>(null);
  const [showDirectory, setShowDirectory] = useState(false);
  const { favoriteSet, toggleFavorite } = useFavorites();
  const toolbar = useRef<HTMLDivElement>(null);
  const entries = useMemo(() => results(filters), [filters]);
  const filtered = Boolean(query || generation || type);
  const count = entries.length;
  const change = (next: Partial<typeof defaults>) => {
    setFilters((current) => ({ ...current, ...next }));
    setLimit(batch);
  };
  useEffect(() => {
    const hotkey = (event: KeyboardEvent) => {
      if (
        (event.metaKey || event.ctrlKey) &&
        event.key.toLowerCase() === "k" &&
        !document.querySelector("dialog[open]")
      ) {
        event.preventDefault();
        toolbar.current?.querySelector("input")?.focus();
      }
    };
    window.addEventListener("keydown", hotkey);
    return () => window.removeEventListener("keydown", hotkey);
  }, []);
  return (
    <section id="dex" aria-label="全国图鉴">
      <div className="toolbar" ref={toolbar}>
        <button
          className="toolbar-menu-button pixel-button"
          aria-expanded={showDirectory}
          onClick={() => setShowDirectory((value) => !value)}
        >
          <Pixel name="layers" size={16} />
          分类
        </button>
        <div className="search-field">
          <Pixel name="search" size={20} />
          <Input
            className="dex-input"
            type="search"
            placeholder="搜索宝可梦名称或编号…"
            aria-label="搜索宝可梦"
            autoComplete="off"
            value={query}
            onChange={(e) => change({ query: e.target.value })}
            borderColor={ink}
            bg="#fffefa"
            textColor={ink}
          />
          {!query && <kbd>⌘ K</kbd>}
        </div>
        <label className="chooser">
          <Pixel name="layers" size={19} />
          <select
            aria-label="世代筛选"
            value={generation}
            onChange={(e) => change({ generation: e.target.value })}
          >
            <option value="">全部世代</option>
            {generations.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name}
              </option>
            ))}
          </select>
          <Pixel name="down" size={13} />
        </label>
        <label className="chooser">
          <Pixel name="stone" size={18} />
          <select
            aria-label="属性筛选"
            value={type}
            onChange={(e) => change({ type: e.target.value })}
          >
            <option value="">全部属性</option>
            {types.map((t) => (
              <option key={t} value={t}>
                {typeLabels[t]}属性
              </option>
            ))}
          </select>
          <Pixel name="down" size={13} />
        </label>
        <Button
          className="pixel-button random"
          bg="#ffda59"
          shadow="#cc913c"
          borderColor={ink}
          disabled={!count}
          onClick={() => setSelected(Math.floor(Math.random() * count))}
        >
          <Pixel name="dice" size={19} />
          随机一只
        </Button>
      </div>
      {showDirectory && (
        <Card
          className="panel mobile-directory"
          bg="#fffefa"
          borderColor={ink}
          shadowColor={ink}
        >
          <h3>按分类浏览</h3>
          <div className="mobile-gen">
            {generations.map((g) => (
              <Link key={g.id} href={generationPath(g.id)} prefetch={false}>
                {g.region}
              </Link>
            ))}
          </div>
          <div className="mobile-types">
            {types.map((t) => (
              <Link
                key={t}
                href={typePath(t)}
                prefetch={false}
                className={`type-${t}`}
              >
                <TypeMark type={t} />
                {typeLabels[t]}
              </Link>
            ))}
          </div>
        </Card>
      )}
      <div className="result-bar">
        <h2 aria-live="polite">
          <i className="mini-dex" aria-hidden="true" />
          {filtered ? "筛选结果" : "全部宝可梦"}
          <span className="count">{count.toLocaleString("zh-CN")}</span>
        </h2>
        {filtered && (
          <button className="reset" onClick={() => change(defaults)}>
            重置
          </button>
        )}
        <label className="sort">
          <Pixel name="sort" size={15} />
          <select
            aria-label="排序"
            value={sort}
            onChange={(e) => change({ sort: e.target.value })}
          >
            <option value="asc">编号升序</option>
            <option value="desc">编号降序</option>
            <option value="name">名称 A–Z</option>
          </select>
          <Pixel name="down" size={12} />
        </label>
        <div className="view-toggle" role="group" aria-label="显示方式">
          <button
            aria-label="网格视图"
            aria-pressed={!listMode}
            onClick={() => setListMode(false)}
          >
            <Pixel name="grid" size={17} />
          </button>
          <button
            aria-label="列表视图"
            aria-pressed={listMode}
            onClick={() => setListMode(true)}
          >
            <Pixel name="list" size={17} />
          </button>
        </div>
      </div>
      {count > 0 ? (
        <>
          <div className={listMode ? "deck list-view" : "deck"}>
            {entries.slice(0, limit).map((item, i) => (
              <Entry
                key={item.id}
                item={item}
                saved={favoriteSet.has(item.id)}
                onFavorite={() => toggleFavorite(item.id)}
                preview={() => setSelected(i)}
                index={i}
              />
            ))}
          </div>
          {limit < count && (
            <div className="load">
              <Button
                className="pixel-button"
                bg="#fffefa"
                borderColor={ink}
                onClick={() => setLimit((l) => l + batch)}
              >
                <Pixel name="plus" size={15} />
                加载更多
              </Button>
              <span>
                已显示 {limit} / {count}
              </span>
            </div>
          )}
        </>
      ) : (
        <Card
          className="panel empty"
          bg="#fffefa"
          borderColor={ink}
          shadowColor={ink}
        >
          <Image src="/pokemon/54.webp" alt="可达鸭" width={104} height={104} />
          <h3>没有找到匹配的宝可梦</h3>
          <p>试试其他名称、编号或筛选条件。</p>
          <Button
            className="pixel-button"
            bg="#ffda59"
            borderColor={ink}
            onClick={() => change(defaults)}
          >
            查看全部
          </Button>
        </Card>
      )}
      {selected !== null && entries[selected] && (
        <Dialog label="图鉴预览" onClose={() => setSelected(null)}>
          <QuickView
            item={entries[selected]}
            move={
              count > 1
                ? (delta) => setSelected((selected + count + delta) % count)
                : undefined
            }
          />
        </Dialog>
      )}
    </section>
  );
}
