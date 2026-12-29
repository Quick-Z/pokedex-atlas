import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Pokédex Atlas · 全国宝可梦图鉴",
  description: "探索九个世代的 1,025 只宝可梦，按世代、属性和关键词快速查找。",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
