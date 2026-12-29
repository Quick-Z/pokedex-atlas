# Pokédex Atlas

一个纯前端的 Next.js 宝可梦全国图鉴，包含九个世代的 1,025 个物种、简体中文名、属性筛选、世代筛选、搜索、排序与本地收藏。

## 本地开发

```bash
npm install
npm run dev
```

## 生成静态站点

```bash
npm run build
```

构建结果位于 `out/`，可直接用于 Cloudflare Workers Static Assets 或 Cloudflare Pages。

## Cloudflare Workers

项目根目录已经包含 `wrangler.toml`。完成构建后运行

```bash
npx wrangler deploy
```

图鉴数据来自 [PokéAPI](https://pokeapi.co/)，本项目将公开的官方立绘统一转为 WebP 并随站点部署。宝可梦图像与名称版权归 Nintendo / Creatures / GAME FREAK 所有。
