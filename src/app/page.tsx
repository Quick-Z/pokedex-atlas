import Image from "next/image";
import Link from "next/link";
import { base, brand, pageMeta, Schema, website } from "@/lib/site";
import { Directory } from "@/lib/catalog";
import { Icon } from "./icon-set";
import Explorer from "./explorer";

export const metadata = pageMeta(
  "宝可梦全国图鉴 · 第 1–9 世代 1,025 只宝可梦",
  "按中文名、英文名、全国编号或属性搜索 1,025 只宝可梦。浏览第一至第九世代图鉴，查看官方立绘、身高体重、特性、种族值、属性弱点与进化关系。",
  "/",
);

export default function Home() {
  return (
    <main>
      <Schema
        data={[
          {
            "@type": "WebSite",
            "@id": website,
            name: brand,
            alternateName: "宝可梦全国图鉴",
            url: base + "/",
            inLanguage: "zh-CN",
          },
          {
            "@type": "CollectionPage",
            url: base + "/",
            name: "宝可梦全国图鉴",
            isPartOf: { "@id": website },
            inLanguage: "zh-CN",
            description: metadata.description,
          },
        ]}
      />
      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">
            <Icon name="spark" size={15} /> 全国图鉴 · National Pokédex
          </p>
          <h1>
            宝可梦<span>全国图鉴</span>
          </h1>
          <p className="hero-description">
            从妙蛙种子到桃歹郎，查找九个世代的宝可梦，了解它们的属性、特性、种族值和进化关系。
          </p>
          <div className="hero-actions">
            <a className="primary-button" href="#dex">
              开始探索 <Icon name="arrow" size={17} />
            </a>
            <Link
              className="quiet-button"
              href="/pokemon/pikachu/"
              prefetch={false}
            >
              查看皮卡丘图鉴
            </Link>
          </div>
          <div className="hero-footnote">
            <span className="mini-avatars">
              <Image width={28} height={28} src="/pokemon/1.webp" alt="" />
              <Image width={28} height={28} src="/pokemon/25.webp" alt="" />
              <Image width={28} height={28} src="/pokemon/150.webp" alt="" />
            </span>
            <span>
              <strong>1,025</strong> 只宝可梦 · 中英文对照
            </span>
          </div>
        </div>
        <div className="hero-visual" aria-label="皮卡丘图鉴卡片">
          <div className="visual-orbit orbit-one" />
          <div className="visual-orbit orbit-two" />
          <div className="hero-card hero-card-back">
            <span>001</span>
            <b>GRASS</b>
          </div>
          <div className="hero-card hero-card-front">
            <div className="hero-card-top">
              <span>NO. 0025</span>
              <span className="hero-star">✦</span>
            </div>
            <div className="hero-image-stage">
              <div className="image-glow" />
              <Image
                src="/pokemon/25.webp"
                width={475}
                height={475}
                preload
                alt="皮卡丘 Pikachu"
              />
            </div>
            <div className="hero-card-info">
              <div>
                <span>鼠宝可梦</span>
                <strong>皮卡丘</strong>
              </div>
              <span className="type-pill type-electric">电</span>
            </div>
          </div>
          <div className="floating-note note-top">
            <span className="note-dot yellow" />第 1 世代 · 关都
          </div>
          <div className="floating-note note-bottom">
            <span className="note-dot blue" />
            全国编号 #0025
          </div>
        </div>
      </section>

      <section className="stats-strip" aria-label="图鉴概览">
        <div className="stat-item">
          <span className="stat-icon stat-blue">
            <Icon name="grid" size={18} />
          </span>
          <div>
            <strong>1,025</strong>
            <span>全国图鉴</span>
          </div>
        </div>
        <div className="stat-item">
          <span className="stat-icon stat-yellow">✦</span>
          <div>
            <strong>9</strong>
            <span>探索世代</span>
          </div>
        </div>
        <div className="stat-item">
          <span className="stat-icon stat-coral">◌</span>
          <div>
            <strong>18</strong>
            <span>宝可梦属性</span>
          </div>
        </div>
        <div className="stat-callout">
          <span>Tip</span>
          <strong>点击宝可梦名称查看种族值与弱点</strong>
          <Icon name="arrow" size={18} />
        </div>
      </section>

      <Explorer />
      <div className="frame">
        <Directory />
      </div>
    </main>
  );
}
