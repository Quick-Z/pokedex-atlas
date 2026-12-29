import Image from "next/image";
import Link from "next/link";
import { Card } from "pixel-retroui";
import { pokemon, variantPath, variantPixelPath, type Variant } from "./dex";
import { ink, Pixel } from "./pixels";
import variants from "@/data/variants.json";

export const variantGroups = [
  "Mega进化",
  "超极巨化",
  "阿罗拉形态",
  "伽勒尔形态",
  "洗翠形态",
  "帕底亚形态",
  "霸主形态",
  "帽子形态",
  "伙伴形态",
  "华丽大赛形态",
  "性别形态",
  "特殊形态",
  "原始形态",
];
const groupSlugs: Record<string, string> = {
  Mega进化: "mega",
  超极巨化: "gigantamax",
  阿罗拉形态: "alola",
  伽勒尔形态: "galar",
  洗翠形态: "hisui",
  帕底亚形态: "paldea",
  霸主形态: "totem",
  帽子形态: "cap",
  伙伴形态: "starter",
  华丽大赛形态: "contest",
  性别形态: "gender",
  特殊形态: "special",
  原始形态: "origin",
};
export const variantGroupSlug = (group: string) =>
  groupSlugs[group] || "special";
export function variantGroupPath(group: string) {
  return `/variants/group/${variantGroupSlug(group)}/`;
}
export function VariantList({ entries }: { entries: Variant[] }) {
  return (
    <ul className="species-list variant-list">
      {entries.map((item) => (
        <li key={item.id}>
          <Link href={variantPath(item)} prefetch={false}>
            <Card
              className={`panel mini-card type-${item.types[0]}`}
              bg="#fffefa"
              borderColor={ink}
              shadowColor={ink}
            >
              <div className="mini-art">
                <Image
                  width={112}
                  height={112}
                  loading="lazy"
                  decoding="async"
                  src={variantPixelPath(item)}
                  alt={item.zhName}
                  className="pixel-art"
                />
              </div>
              <span>
                <small>#{String(item.id).padStart(5, "0")}</small>
                <strong>{item.zhName}</strong>
                <span lang="en">{item.name}</span>
              </span>
            </Card>
          </Link>
        </li>
      ))}
    </ul>
  );
}
export function variantBySlug(slug: string) {
  const item = (variants as Variant[]).find((v) => v.slug === slug);
  if (!item) return null;
  return { item, base: pokemon.find((p) => p.id === item.baseId) };
}
export function VariantGroupIcon({ group }: { group: string }) {
  return (
    <Pixel
      name={
        group.includes("Mega")
          ? "star"
          : group.includes("超")
            ? "layers"
            : group.includes("帽子")
              ? "triangle"
              : "stone"
      }
      size={18}
    />
  );
}
