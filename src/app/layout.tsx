import type { Metadata } from "next";
import Link from "next/link";
import { base, brand } from "@/lib/site";
import "./globals.css";
import "./index-pages.css";

export const metadata: Metadata = {
  metadataBase: new URL(base),
  applicationName: brand,
  title: "全国宝可梦图鉴 | Pokédex Atlas",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="zh-CN">
      <body>
        <div className="site-shell" id="top">
          <nav className="top-nav" aria-label="主导航">
            <Link
              className="brand"
              href="/"
              prefetch={false}
              aria-label="Pokédex Atlas 首页"
            >
              <span className="brand-mark">
                <span />
                <span />
                <span />
              </span>
              <span>
                <strong>POKÉDEX</strong>
                <em>ATLAS</em>
              </span>
            </Link>
            <div className="nav-links">
              <Link href="/#dex" prefetch={false}>
                图鉴
              </Link>
              <Link href="/#generations" prefetch={false}>
                世代
              </Link>
              <Link href="/#types" prefetch={false}>
                属性
              </Link>
              <a href="#about">关于</a>
            </div>
          </nav>
          {children}
          <footer id="about" className="site-footer">
            <Link href="/" prefetch={false} className="footer-brand">
              <span className="brand-mark">
                <span />
                <span />
                <span />
              </span>
              <span>
                <strong>POKÉDEX</strong>
                <em>ATLAS</em>
              </span>
            </Link>
            <p>
              非官方宝可梦图鉴 · 资料来自{" "}
              <a href="https://pokeapi.co/">PokéAPI</a>
            </p>
            <div className="footer-credit">
              图像与名称 © Nintendo / Creatures / GAME FREAK
            </div>
          </footer>
        </div>
      </body>
    </html>
  );
}
