"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  type Pokemon,
  pokemon,
  regions,
  generations,
  types,
  typeLabels,
  number as formatNumber,
  speciesPath,
  generationPath,
  typePath,
} from "@/lib/dex";
import { useFavorites } from "@/lib/favorites";
import { Icon } from "./icon-set";

const typeOrder = ["all", ...types];
const generationChoices = [
  { value: "all", label: "全部世代" },
  ...generations.map((g) => ({ value: String(g.id), label: g.region })),
];
const typeClass = (type: string) => "type-pill type-" + type;

function PokemonCard({
  item,
  active,
  favorite,
  onSelect,
  onFavorite,
}: {
  item: Pokemon;
  active: boolean;
  favorite: boolean;
  onSelect: () => void;
  onFavorite: () => void;
}) {
  return (
    <article className={`pokemon-card ${active ? "is-active" : ""}`}>
      <div className="card-topline">
        <span className="dex-number">{formatNumber(item.id)}</span>
        <button
          className={`favorite-button ${favorite ? "is-favorite" : ""}`}
          aria-label={favorite ? `取消收藏 ${item.name}` : `收藏 ${item.name}`}
          onClick={onFavorite}
        >
          <Icon name="heart" size={16} />
        </button>
      </div>
      <button
        className="pokemon-art-wrap"
        aria-label={`预览${item.zhName}档案`}
        onClick={onSelect}
      >
        <span className="art-halo" />
        <Image
          width={475}
          height={475}
          src={item.image}
          alt={`${item.zhName} ${item.name}`}
          loading="lazy"
          className="pokemon-art"
        />
      </button>
      <div className="card-copy">
        <Link
          href={speciesPath(item)}
          prefetch={false}
          className="pokemon-name-row"
        >
          <h3>{item.zhName}</h3>
          <span className="english-name" lang="en">
            {item.name}
          </span>
        </Link>
        <div className="type-row">
          {item.types.map((type) => (
            <Link
              className={typeClass(type)}
              key={type}
              href={typePath(type)}
              prefetch={false}
            >
              {typeLabels[type]}
            </Link>
          ))}
        </div>
      </div>
    </article>
  );
}

export default function Explorer() {
  const [query, setQuery] = useState("");
  const [generation, setGeneration] = useState("all");
  const [type, setType] = useState<string>("all");
  const [sort, setSort] = useState<"number" | "name">("number");
  const [visibleCount, setVisibleCount] = useState(48);
  const [selected, setSelected] = useState<Pokemon>(pokemon[24]);
  const { favoriteSet, toggleFavorite } = useFavorites();
  const search = useRef<HTMLInputElement>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [showProfile, setShowProfile] = useState(false);

  useEffect(() => {
    const focus = (event: KeyboardEvent) => {
      if (
        (event.metaKey || event.ctrlKey) &&
        event.key.toLowerCase() === "k" &&
        !showProfile
      ) {
        event.preventDefault();
        search.current?.focus();
      }
    };
    window.addEventListener("keydown", focus);
    return () => window.removeEventListener("keydown", focus);
  }, [showProfile]);

  useEffect(() => {
    if (!showProfile) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setShowProfile(false);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [showProfile]);

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    const id = /^#?\d+$/.test(normalized)
      ? Number(normalized.replace("#", ""))
      : null;
    const attribute = types.find(
      (t) =>
        t === normalized || typeLabels[t] === normalized.replace(/属性$/, ""),
    );
    const result = pokemon.filter((item) => {
      const matchesQuery =
        id !== null
          ? item.id === id
          : attribute
            ? item.types.includes(attribute)
            : [item.name, item.zhName, item.slug].some((value) =>
                value.toLowerCase().includes(normalized),
              );
      const matchesGeneration =
        generation === "all" || item.generation === Number(generation);
      const matchesType = type === "all" || item.types.includes(type);
      return matchesQuery && matchesGeneration && matchesType;
    });
    if (sort === "name")
      return [...result].sort((a, b) => a.name.localeCompare(b.name));
    return result;
  }, [generation, query, sort, type]);

  const currentSelected =
    filtered.find((item) => item.id === selected.id) ?? filtered[0] ?? selected;
  const visiblePokemon = filtered.slice(0, visibleCount);
  const clearFilters = () => {
    setQuery("");
    setGeneration("all");
    setType("all");
    setSort("number");
    setVisibleCount(48);
  };
  const selectedIsFavorite = favoriteSet.has(currentSelected.id);
  const updateQuery = (value: string) => {
    setQuery(value);
    setVisibleCount(48);
  };
  const updateGeneration = (value: string) => {
    setGeneration(value);
    setVisibleCount(48);
  };
  const updateType = (value: string) => {
    setType(value);
    setVisibleCount(48);
  };
  const updateSort = (value: "number" | "name") => {
    setSort(value);
    setVisibleCount(48);
  };

  return (
    <>
      <section className="dex-section" id="dex">
        <div className="section-heading">
          <div>
            <p className="eyebrow">EXPLORE THE INDEX</p>
            <h2>
              全国图鉴 <span>/</span> 全部宝可梦
            </h2>
          </div>
          <div className="result-count">
            <strong>{filtered.length.toLocaleString("zh-CN")}</strong>
            <span>个结果</span>
          </div>
        </div>

        <div className="search-row">
          <label className="search-box">
            <Icon name="search" size={20} />
            <input
              ref={search}
              type="search"
              value={query}
              onChange={(event) => updateQuery(event.target.value)}
              placeholder="搜索名称、编号或属性…"
              aria-label="搜索宝可梦"
            />
            <kbd>⌘ K</kbd>
          </label>
          <button
            aria-expanded={showFilters}
            className={`filter-toggle ${showFilters ? "is-open" : ""}`}
            onClick={() => setShowFilters((value) => !value)}
          >
            <Icon name="filter" size={17} /> 筛选{" "}
            <span>
              {[generation !== "all", type !== "all"].filter(Boolean).length ||
                ""}
            </span>
          </button>
          <label className="sort-select">
            <span>排序</span>
            <select
              value={sort}
              onChange={(event) =>
                updateSort(event.target.value as "number" | "name")
              }
            >
              <option value="number">全国编号</option>
              <option value="name">名称 A–Z</option>
            </select>
          </label>
        </div>

        <div className={`filter-panel ${showFilters ? "is-open" : ""}`}>
          <div className="filter-group">
            <span className="filter-label">世代</span>
            <div className="filter-chips">
              {generationChoices.map((item) => (
                <button
                  className={`filter-chip ${generation === item.value ? "is-selected" : ""}`}
                  onClick={() => updateGeneration(item.value)}
                  key={item.value}
                >
                  {item.label}
                  {item.value !== "all" && <small>G{item.value}</small>}
                </button>
              ))}
            </div>
          </div>
          <div className="filter-group">
            <span className="filter-label">属性</span>
            <div className="filter-chips">
              {typeOrder.map((item) => (
                <button
                  className={`filter-chip type-filter ${type === item ? "is-selected" : ""}`}
                  onClick={() => updateType(item)}
                  key={item}
                >
                  {item === "all" ? "全部属性" : typeLabels[item]}
                  {item !== "all" && <span className={`type-dot ${item}`} />}
                </button>
              ))}
            </div>
          </div>
          {(query || generation !== "all" || type !== "all") && (
            <button className="clear-button" onClick={clearFilters}>
              <Icon name="close" size={14} /> 清除筛选
            </button>
          )}
        </div>

        <div className={filtered.length ? "dex-layout" : "empty-layout"}>
          <div className="dex-results">
            {filtered.length === 0 ? (
              <div className="empty-state">
                <div className="empty-ball">?</div>
                <h3>没有找到这只宝可梦</h3>
                <p>试试换个关键词，或清除筛选条件。</p>
                <button className="primary-button" onClick={clearFilters}>
                  查看全部
                </button>
              </div>
            ) : (
              <>
                <div className="pokemon-grid">
                  {visiblePokemon.map((item) => (
                    <PokemonCard
                      key={item.id}
                      item={item}
                      active={currentSelected.id === item.id}
                      favorite={favoriteSet.has(item.id)}
                      onSelect={() => {
                        setSelected(item);
                        if (window.matchMedia("(max-width: 820px)").matches)
                          setShowProfile(true);
                      }}
                      onFavorite={() => toggleFavorite(item.id)}
                    />
                  ))}
                </div>
                {visibleCount < filtered.length && (
                  <div className="load-more-wrap">
                    <button
                      className="load-more"
                      onClick={() => setVisibleCount((value) => value + 48)}
                    >
                      加载更多{" "}
                      <span>
                        {Math.min(48, filtered.length - visibleCount)} 只
                      </span>
                      <Icon name="arrow" size={17} />
                    </button>
                    <p>
                      已显示 {Math.min(visibleCount, filtered.length)} /{" "}
                      {filtered.length}
                    </p>
                  </div>
                )}
              </>
            )}
          </div>
          {filtered.length > 0 && (
            <aside className="detail-panel" aria-live="polite">
              <div className="detail-panel-header">
                <div>
                  <span className="eyebrow">POKÉMON PROFILE</span>
                  <h3>图鉴档案</h3>
                </div>
                <button
                  className={`detail-heart ${selectedIsFavorite ? "is-favorite" : ""}`}
                  onClick={() => toggleFavorite(currentSelected.id)}
                  aria-label="收藏当前宝可梦"
                >
                  <Icon name="heart" size={18} />
                </button>
              </div>
              <div className="detail-art">
                <div className="detail-grid-lines" />
                <Image
                  width={475}
                  height={475}
                  src={currentSelected.image}
                  alt={currentSelected.zhName}
                />
                <span className="detail-number">
                  {formatNumber(currentSelected.id)}
                </span>
              </div>
              <div className="detail-name">
                <span>{currentSelected.name}</span>
                <h4>
                  <Link href={speciesPath(currentSelected)} prefetch={false}>
                    {currentSelected.zhName}
                  </Link>
                </h4>
              </div>
              <div className="detail-types">
                {currentSelected.types.map((item) => (
                  <span className={typeClass(item)} key={item}>
                    {typeLabels[item] ?? item}
                  </span>
                ))}
              </div>
              <div className="detail-rule" />
              <div className="detail-meta">
                <div>
                  <span>所属世代</span>
                  <strong>
                    <Link
                      href={generationPath(currentSelected.generation)}
                      prefetch={false}
                      onClick={() => setShowProfile(false)}
                    >
                      第 {currentSelected.generation} 世代 ·{" "}
                      {regions[currentSelected.generation - 1]}
                    </Link>
                  </strong>
                </div>
                <div>
                  <span>全国编号</span>
                  <strong>{formatNumber(currentSelected.id)}</strong>
                </div>
                <div>
                  <span>图鉴状态</span>
                  <strong className="verified">
                    <i /> 已收录
                  </strong>
                </div>
              </div>
              <button
                className="profile-button"
                onClick={() => setShowProfile(true)}
              >
                查看完整档案 <Icon name="arrow" size={17} />
              </button>
            </aside>
          )}
        </div>
      </section>

      {showProfile && (
        <div
          className="profile-overlay"
          role="presentation"
          onClick={() => setShowProfile(false)}
        >
          <section
            className="profile-drawer"
            role="dialog"
            aria-modal="true"
            aria-labelledby="profile-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="profile-drawer-head">
              <div>
                <span className="eyebrow">COMPLETE PROFILE</span>
                <h3>完整图鉴档案</h3>
              </div>
              <button
                className="drawer-close"
                onClick={() => setShowProfile(false)}
                aria-label="关闭完整档案"
              >
                <Icon name="close" size={19} />
              </button>
            </div>
            <div className="profile-drawer-content">
              <div className="profile-drawer-art">
                <div className="detail-grid-lines" />
                <Image
                  width={475}
                  height={475}
                  src={currentSelected.image}
                  alt={currentSelected.zhName}
                />
                <span>{formatNumber(currentSelected.id)}</span>
              </div>
              <div className="profile-drawer-summary">
                <span className="profile-drawer-kicker">
                  {currentSelected.name}
                </span>
                <h4 id="profile-title">{currentSelected.zhName}</h4>
                <p>
                  全国图鉴第 {currentSelected.id} 号 · 第{" "}
                  {currentSelected.generation} 世代 ·{" "}
                  {regions[currentSelected.generation - 1]}
                </p>
                <div className="detail-types">
                  {currentSelected.types.map((item) => (
                    <span className={typeClass(item)} key={item}>
                      {typeLabels[item] ?? item}
                    </span>
                  ))}
                </div>
              </div>
            </div>
            <div className="profile-facts">
              <div>
                <span>全国编号</span>
                <strong>{formatNumber(currentSelected.id)}</strong>
              </div>
              <div>
                <span>所属世代</span>
                <strong>
                  <Link
                    href={generationPath(currentSelected.generation)}
                    prefetch={false}
                    onClick={() => setShowProfile(false)}
                  >
                    第 {currentSelected.generation} 世代 ·{" "}
                    {regions[currentSelected.generation - 1]}
                  </Link>
                </strong>
              </div>
              <div>
                <span>属性</span>
                <strong>
                  {currentSelected.types
                    .map((item) => typeLabels[item] ?? item)
                    .join(" / ")}
                </strong>
              </div>
              <div>
                <span>图鉴状态</span>
                <strong className="verified">
                  <i /> 已收录
                </strong>
              </div>
            </div>
            <div className="profile-drawer-footer">
              <button
                className={`profile-favorite ${selectedIsFavorite ? "is-favorite" : ""}`}
                onClick={() => toggleFavorite(currentSelected.id)}
              >
                <Icon name="heart" size={17} />{" "}
                {selectedIsFavorite ? "已收藏" : "加入收藏"}
              </button>
              <Link
                className="deep-link"
                prefetch={false}
                href={speciesPath(currentSelected)}
                onClick={() => setShowProfile(false)}
              >
                种族值、弱点与进化关系 →
              </Link>
            </div>
          </section>
        </div>
      )}
    </>
  );
}
