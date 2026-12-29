import { base, brand, pageMeta, Schema, website } from "@/lib/site";
import { Directory } from "@/lib/catalog";
import { Meadow } from "./meadow";
import Explorer from "./explorer";

export const metadata = pageMeta(
  "宝可梦全国图鉴 · 第 1–9 世代 1,025 只宝可梦",
  "按中文名、英文名、全国编号或属性搜索 1,025 只宝可梦。浏览第一至第九世代图鉴，查看官方立绘、身高体重、特性、种族值、属性弱点与进化关系。",
  "/",
);

export default function Home() {
  return (
    <main className="frame home">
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
      <Meadow />
      <Explorer />
      <Directory />
    </main>
  );
}
