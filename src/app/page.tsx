"use client";

import { useEffect, useMemo, useState } from "react";
import pokemon from "@/data/pokemon.json";

type Pokemon = (typeof pokemon)[number];
type TypeFilter = "all" | string;

const generations = [
  { value: "all", label: "全部世代" },
  { value: "1", label: "关都" },
  { value: "2", label: "城都" },
  { value: "3", label: "丰缘" },
  { value: "4", label: "神奥" },
  { value: "5", label: "合众" },
  { value: "6", label: "卡洛斯" },
  { value: "7", label: "阿罗拉" },
  { value: "8", label: "伽勒尔" },
  { value: "9", label: "帕底亚" },
] as const;

const generationNames: Record<number, string> = {
  1: "关都",
  2: "城都",
  3: "丰缘",
  4: "神奥",
  5: "合众",
  6: "卡洛斯",
  7: "阿罗拉",
  8: "伽勒尔",
  9: "帕底亚",
};

const typeLabels: Record<string, string> = {
  normal: "一般",
  fire: "火",
  water: "水",
  electric: "电",
  grass: "草",
  ice: "冰",
  fighting: "格斗",
  poison: "毒",
  ground: "地面",
  flying: "飞行",
  psychic: "超能",
  bug: "虫",
  rock: "岩石",
  ghost: "幽灵",
  dragon: "龙",
  dark: "恶",
  steel: "钢",
  fairy: "妖精",
};

const typeOrder = ["all", "fire", "water", "grass", "electric", "psychic", "dragon", "fairy"];

function formatNumber(id: number) {
  return `#${String(id).padStart(4, "0")}`;
}

function typeClass(type: string) {
  return `type-pill type-${type}`;
}

function Icon({ name, size = 18 }: { name: "search" | "arrow" | "heart" | "grid" | "spark" | "close" | "filter"; size?: number }) {
  const common = { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  if (name === "search") return <svg {...common}><circle cx="11" cy="11" r="6.8" /><path d="m16.2 16.2 4.2 4.2" /></svg>;
  if (name === "heart") return <svg {...common}><path d="M20.8 8.8c0 5.3-8.8 10.1-8.8 10.1S3.2 14.1 3.2 8.8A4.7 4.7 0 0 1 12 6.4a4.7 4.7 0 0 1 8.8 2.4Z" /></svg>;
  if (name === "arrow") return <svg {...common}><path d="M5 12h13" /><path d="m13 6 6 6-6 6" /></svg>;
  if (name === "grid") return <svg {...common}><rect x="4" y="4" width="6" height="6" rx="1" /><rect x="14" y="4" width="6" height="6" rx="1" /><rect x="4" y="14" width="6" height="6" rx="1" /><rect x="14" y="14" width="6" height="6" rx="1" /></svg>;
  if (name === "spark") return <svg {...common}><path d="m12 3 1.6 5.4L19 10l-5.4 1.6L12 17l-1.6-5.4L5 10l5.4-1.6L12 3Z" /><path d="m19.2 16.8.7 2.3 2.1.7-2.1.6-.7 2.3-.7-2.3-2.1-.6 2.1-.7.7-2.3Z" /></svg>;
  if (name === "close") return <svg {...common}><path d="m6 6 12 12M18 6 6 18" /></svg>;
  return <svg {...common}><path d="M4 6h16M7 12h10M10 18h4" /></svg>;
}

function PokemonCard({ item, active, favorite, onSelect, onFavorite }: { item: Pokemon; active: boolean; favorite: boolean; onSelect: () => void; onFavorite: () => void }) {
  return (
    <article className={`pokemon-card ${active ? "is-active" : ""}`} onClick={onSelect}>
      <div className="card-topline">
        <span className="dex-number">{formatNumber(item.id)}</span>
        <button className={`favorite-button ${favorite ? "is-favorite" : ""}`} aria-label={favorite ? `取消收藏 ${item.name}` : `收藏 ${item.name}`} onClick={(event) => { event.stopPropagation(); onFavorite(); }}>
          <Icon name="heart" size={16} />
        </button>
      </div>
      <div className="pokemon-art-wrap">
        <div className="art-halo" />
        <img src={item.image} alt={`${item.zhName} ${item.name}`} loading="lazy" className="pokemon-art" />
      </div>
      <div className="card-copy">
        <div className="pokemon-name-row">
          <h3>{item.zhName}</h3>
          <span className="english-name">{item.name}</span>
        </div>
        <div className="type-row">
          {item.types.map((type) => <span className={typeClass(type)} key={type}>{typeLabels[type] ?? type}</span>)}
        </div>
      </div>
    </article>
  );
}

export default function Home() {
  const [query, setQuery] = useState("");
  const [generation, setGeneration] = useState("all");
  const [type, setType] = useState<TypeFilter>("all");
  const [sort, setSort] = useState<"number" | "name">("number");
  const [visibleCount, setVisibleCount] = useState(48);
  const [selected, setSelected] = useState<Pokemon>(pokemon[24]);
  const [favorites, setFavorites] = useState<number[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      const saved = window.localStorage.getItem("pokemon-dex-favorites");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [showFilters, setShowFilters] = useState(false);
  const [showProfile, setShowProfile] = useState(false);

  useEffect(() => {
    window.localStorage.setItem("pokemon-dex-favorites", JSON.stringify(favorites));
  }, [favorites]);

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
    const result = pokemon.filter((item) => {
      const matchesQuery = !normalized || [item.name, item.zhName, item.slug, String(item.id)].some((value) => value.toLowerCase().includes(normalized));
      const matchesGeneration = generation === "all" || item.generation === Number(generation);
      const matchesType = type === "all" || item.types.includes(type);
      return matchesQuery && matchesGeneration && matchesType;
    });
    if (sort === "name") return [...result].sort((a, b) => a.name.localeCompare(b.name));
    return result;
  }, [generation, query, sort, type]);

  const currentSelected = filtered.find((item) => item.id === selected.id) ?? filtered[0] ?? selected;
  const visiblePokemon = filtered.slice(0, visibleCount);
  const favoriteSet = new Set(favorites);
  const toggleFavorite = (id: number) => setFavorites((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
  const clearFilters = () => { setQuery(""); setGeneration("all"); setType("all"); setSort("number"); setVisibleCount(48); };
  const selectedIsFavorite = favoriteSet.has(currentSelected.id);
  const updateQuery = (value: string) => { setQuery(value); setVisibleCount(48); };
  const updateGeneration = (value: string) => { setGeneration(value); setVisibleCount(48); };
  const updateType = (value: TypeFilter) => { setType(value); setVisibleCount(48); };
  const updateSort = (value: "number" | "name") => { setSort(value); setVisibleCount(48); };

  return (
    <main className="site-shell">
      <nav className="top-nav">
        <a className="brand" href="#top" aria-label="Pokédex Atlas 首页">
          <span className="brand-mark"><span /><span /><span /></span>
          <span><strong>POKÉDEX</strong><em>ATLAS</em></span>
        </a>
        <div className="nav-links">
          <a className="nav-link is-current" href="#dex">图鉴</a>
          <a className="nav-link" href="#generations">世代</a>
          <a className="nav-link" href="#about">关于</a>
        </div>
        <div className="nav-meta"><span className="status-dot" /> 数据已更新至 2024</div>
      </nav>

      <section className="hero" id="top">
        <div className="hero-copy">
          <p className="eyebrow"><Icon name="spark" size={15} /> 全国图鉴 · National Pokédex</p>
          <h1>发现每一只<br /><span>属于你的</span>宝可梦</h1>
          <p className="hero-description">从妙蛙种子到太晶化传说，探索九个世代的完整图鉴。用属性、世代和关键词，快速找到你想了解的伙伴。</p>
          <div className="hero-actions">
            <a className="primary-button" href="#dex">开始探索 <Icon name="arrow" size={17} /></a>
            <button className="quiet-button" onClick={() => { updateQuery("Pikachu"); updateGeneration("all"); updateType("all"); }}>找找皮卡丘</button>
          </div>
          <div className="hero-footnote"><span className="mini-avatars"><img src="/pokemon/1.webp" alt="" /><img src="/pokemon/25.webp" alt="" /><img src="/pokemon/150.webp" alt="" /></span><span><strong>1,025</strong> 个物种 · 由训练家共同记录</span></div>
        </div>
        <div className="hero-visual" aria-label="皮卡丘图鉴卡片">
          <div className="visual-orbit orbit-one" /><div className="visual-orbit orbit-two" />
          <div className="hero-card hero-card-back"><span>001</span><b>GRASS</b></div>
          <div className="hero-card hero-card-front">
            <div className="hero-card-top"><span>NO. 0025</span><span className="hero-star">✦</span></div>
            <div className="hero-image-stage"><div className="image-glow" /><img src="/pokemon/25.webp" alt="皮卡丘" /></div>
            <div className="hero-card-info"><div><span>电鼠宝可梦</span><strong>皮卡丘</strong></div><span className="type-pill type-electric">电</span></div>
          </div>
          <div className="floating-note note-top"><span className="note-dot yellow" />09 世代 · 1,025 发现</div>
          <div className="floating-note note-bottom"><span className="note-dot blue" />统一官方立绘</div>
        </div>
      </section>

      <section className="stats-strip" aria-label="图鉴概览">
        <div className="stat-item"><span className="stat-icon stat-blue"><Icon name="grid" size={18} /></span><div><strong>1,025</strong><span>全国图鉴</span></div></div>
        <div className="stat-item"><span className="stat-icon stat-yellow">✦</span><div><strong>9</strong><span>探索世代</span></div></div>
        <div className="stat-item"><span className="stat-icon stat-coral">◌</span><div><strong>18</strong><span>宝可梦属性</span></div></div>
        <div className="stat-callout"><span>Tip</span><strong>点击任意卡片，查看它的图鉴档案</strong><Icon name="arrow" size={18} /></div>
      </section>

      <section className="dex-section" id="dex">
        <div className="section-heading">
          <div><p className="eyebrow">EXPLORE THE INDEX</p><h2>全国图鉴 <span>/</span> 全部宝可梦</h2></div>
          <div className="result-count"><strong>{filtered.length.toLocaleString("zh-CN")}</strong><span>个结果</span></div>
        </div>

        <div className="search-row">
          <label className="search-box"><Icon name="search" size={20} /><input value={query} onChange={(event) => updateQuery(event.target.value)} placeholder="搜索名称、编号或属性…" aria-label="搜索宝可梦" /><kbd>⌘ K</kbd></label>
          <button className={`filter-toggle ${showFilters ? "is-open" : ""}`} onClick={() => setShowFilters((value) => !value)}><Icon name="filter" size={17} /> 筛选 <span>{[generation !== "all", type !== "all"].filter(Boolean).length || ""}</span></button>
          <label className="sort-select"><span>排序</span><select value={sort} onChange={(event) => updateSort(event.target.value as "number" | "name")}><option value="number">全国编号</option><option value="name">名称 A–Z</option></select></label>
        </div>

        <div className={`filter-panel ${showFilters ? "is-open" : ""}`}>
          <div className="filter-group" id="generations"><span className="filter-label">世代</span><div className="filter-chips">{generations.map((item) => <button className={`filter-chip ${generation === item.value ? "is-selected" : ""}`} onClick={() => updateGeneration(item.value)} key={item.value}>{item.label}{item.value !== "all" && <small>G{item.value}</small>}</button>)}</div></div>
          <div className="filter-group"><span className="filter-label">属性</span><div className="filter-chips">{typeOrder.map((item) => <button className={`filter-chip type-filter ${type === item ? "is-selected" : ""}`} onClick={() => updateType(item)} key={item}>{item === "all" ? "全部属性" : typeLabels[item]}{item !== "all" && <span className={`type-dot ${item}`} />}</button>)}</div></div>
          {(query || generation !== "all" || type !== "all") && <button className="clear-button" onClick={clearFilters}><Icon name="close" size={14} /> 清除筛选</button>}
        </div>

        <div className="dex-layout">
          <div className="dex-results">
            {filtered.length === 0 ? <div className="empty-state"><div className="empty-ball">?</div><h3>没有找到这只宝可梦</h3><p>试试换个关键词，或清除筛选条件。</p><button className="primary-button" onClick={clearFilters}>查看全部</button></div> : <>
              <div className="pokemon-grid">{visiblePokemon.map((item) => <PokemonCard key={item.id} item={item} active={selected.id === item.id} favorite={favoriteSet.has(item.id)} onSelect={() => setSelected(item)} onFavorite={() => toggleFavorite(item.id)} />)}</div>
              {visibleCount < filtered.length && <div className="load-more-wrap"><button className="load-more" onClick={() => setVisibleCount((value) => value + 48)}>加载更多 <span>{Math.min(48, filtered.length - visibleCount)} 只</span><Icon name="arrow" size={17} /></button><p>已显示 {Math.min(visibleCount, filtered.length)} / {filtered.length}</p></div>}
            </>}
          </div>
          <aside className="detail-panel" aria-live="polite">
            <div className="detail-panel-header"><div><span className="eyebrow">POKÉMON PROFILE</span><h3>图鉴档案</h3></div><button className={`detail-heart ${selectedIsFavorite ? "is-favorite" : ""}`} onClick={() => toggleFavorite(currentSelected.id)} aria-label="收藏当前宝可梦"><Icon name="heart" size={18} /></button></div>
            <div className="detail-art"><div className="detail-grid-lines" /><img src={currentSelected.image} alt={currentSelected.zhName} /><span className="detail-number">{formatNumber(currentSelected.id)}</span></div>
            <div className="detail-name"><span>{currentSelected.name}</span><h4>{currentSelected.zhName}</h4></div>
            <div className="detail-types">{currentSelected.types.map((item) => <span className={typeClass(item)} key={item}>{typeLabels[item] ?? item}</span>)}</div>
            <div className="detail-rule" />
            <div className="detail-meta"><div><span>所属世代</span><strong>第 {currentSelected.generation} 世代 · {generationNames[currentSelected.generation]}</strong></div><div><span>全国编号</span><strong>{formatNumber(currentSelected.id)}</strong></div><div><span>图鉴状态</span><strong className="verified"><i /> 已收录</strong></div></div>
            <button className="profile-button" onClick={() => setShowProfile(true)}>查看完整档案 <Icon name="arrow" size={17} /></button>
          </aside>
        </div>
      </section>

      <footer id="about" className="site-footer"><div className="footer-brand"><span className="brand-mark"><span /><span /><span /></span><span><strong>POKÉDEX</strong><em>ATLAS</em></span></div><p>为每一次出发，保留一份清晰的图鉴。</p><div className="footer-credit">图像与名称 © Nintendo / Creatures / GAME FREAK · 数据整理自 PokéAPI</div></footer>

      {showProfile && <div className="profile-overlay" role="presentation" onClick={() => setShowProfile(false)}>
        <section className="profile-drawer" role="dialog" aria-modal="true" aria-labelledby="profile-title" onClick={(event) => event.stopPropagation()}>
          <div className="profile-drawer-head"><div><span className="eyebrow">COMPLETE PROFILE</span><h3>完整图鉴档案</h3></div><button className="drawer-close" onClick={() => setShowProfile(false)} aria-label="关闭完整档案"><Icon name="close" size={19} /></button></div>
          <div className="profile-drawer-content">
            <div className="profile-drawer-art"><div className="detail-grid-lines" /><img src={currentSelected.image} alt={currentSelected.zhName} /><span>{formatNumber(currentSelected.id)}</span></div>
            <div className="profile-drawer-summary"><span className="profile-drawer-kicker">{currentSelected.name}</span><h4 id="profile-title">{currentSelected.zhName}</h4><p>全国图鉴第 {currentSelected.id} 号 · 第 {currentSelected.generation} 世代 · {generationNames[currentSelected.generation]}</p><div className="detail-types">{currentSelected.types.map((item) => <span className={typeClass(item)} key={item}>{typeLabels[item] ?? item}</span>)}</div></div>
          </div>
          <div className="profile-facts"><div><span>全国编号</span><strong>{formatNumber(currentSelected.id)}</strong></div><div><span>所属世代</span><strong>第 {currentSelected.generation} 世代 · {generationNames[currentSelected.generation]}</strong></div><div><span>属性</span><strong>{currentSelected.types.map((item) => typeLabels[item] ?? item).join(" / ")}</strong></div><div><span>图鉴状态</span><strong className="verified"><i /> 已收录</strong></div></div>
          <div className="profile-drawer-footer"><button className={`profile-favorite ${selectedIsFavorite ? "is-favorite" : ""}`} onClick={() => toggleFavorite(currentSelected.id)}><Icon name="heart" size={17} /> {selectedIsFavorite ? "已收藏" : "加入收藏"}</button><span>按 Esc 或点击外部区域关闭</span></div>
        </section>
      </div>}
    </main>
  );
}
