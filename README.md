# Pokédex Atlas

[全国宝可梦图鉴](https://pokedexatlas.dpdns.org/) 收录第一至第九世代 1,025 个物种。页面由 Next.js 静态生成，运行时无需数据库、后端或外部数据请求。

## 开发与验证

```sh
npm ci
npm run dev
```

发布前运行以下命令。SEO 检查使用 Python 3 标准库，直接读取构建后的 HTML 和 XML，检查标题、摘要、规范网址、结构化数据、图片、站内链接和目录覆盖范围。

```sh
npm run lint
npm run build
npm run check:seo
npx wrangler dev --local
```

## 发布和收录

Cloudflare Workers Static Assets 使用 `out/`。登录正确的 Cloudflare 账户后，在项目根目录运行 `npx wrangler deploy`。不要把凭据放进代码或静态目录。保留 `404.html` 和 `_headers`，未知路径应返回 HTTP 404。

- 首页提供即时搜索、收藏、世代和属性入口。临时筛选状态不生成新网址。
- 物种、世代和属性网址分别形如 [皮卡丘](https://pokedexatlas.dpdns.org/pokemon/pikachu/)、[第一世代](https://pokedexatlas.dpdns.org/generation/1/) 和 [电属性](https://pokedexatlas.dpdns.org/type/electric/)。每个页面都有独立的 HTML 和规范网址。
- [站点地图](https://pokedexatlas.dpdns.org/sitemap.xml) 包含 1,053 个网址和 1,025 项图片信息。[抓取规则](https://pokedexatlas.dpdns.org/robots.txt) 指向站点地图。
- 如更换主域名，请同步更新 `src/lib/site.tsx`、`public/_headers` 和 `scripts/check-seo.py` 并重新构建。仅在已验证的搜索站长平台中提交正式域名的站点地图。

## 数据

中英文名称、编号和属性见 `src/data/pokemon.json`。分类、身高（米）、体重（千克）、特性、种族值、进化来源和属性相克数据取自 [PokéAPI CSV 快照](https://github.com/PokeAPI/pokeapi/tree/acf7a9d3a061c6865648e8dc6ce970ae664962fc/data/v2/csv)。详情页以默认形态计算属性相克，不计入特性、道具和场地。进化关系按物种列出，部分进化仅适用于特定形态。

立绘来自 [PokéAPI sprites](https://github.com/PokeAPI/sprites/tree/master/sprites/pokemon/other/official-artwork)，以 WebP 储存在 `public/pokemon/`。本站为非官方图鉴，宝可梦图像与名称版权归 Nintendo / Creatures / GAME FREAK 所有。
