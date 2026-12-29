import type { Metadata } from "next";
import Link from "next/link";
import { base, brand } from "@/lib/site";
import { Navigation } from "./navigation";
import "pixel-retroui/dist/index.css";
import "./globals.css";
import "./index-pages.css";

export const metadata: Metadata = {
  metadataBase: new URL(base), applicationName: brand,
  title: "全国宝可梦图鉴 | Pokédex Atlas",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="zh-CN">
      <head>
        <link rel="preload" href="/retro/fonts/fusion.woff2" as="font" type="font/woff2" crossOrigin="anonymous"/>
        <link rel="preload" href="/retro/fonts/press.woff2" as="font" type="font/woff2" crossOrigin="anonymous"/>
      </head>
      <body id="top">
        <Navigation />
        {children}
        <footer id="about">
          <div className="frame foot-row">
            <p>非官方宝可梦图鉴 · 资料来自 <a href="https://pokeapi.co/">PokéAPI</a></p>
            <span>图像与名称 © Nintendo / Creatures / GAME FREAK</span>
            <Link href="#top" className="up" prefetch={false}>回到顶部 ↑</Link>
          </div>
        </footer>
      </body>
    </html>
  );
}
