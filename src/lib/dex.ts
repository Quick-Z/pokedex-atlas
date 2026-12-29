import pokemon from "@/data/pokemon.json";

export type Pokemon = (typeof pokemon)[number];
export { pokemon };

export const regions = [
  "关都",
  "城都",
  "丰缘",
  "神奥",
  "合众",
  "卡洛斯",
  "阿罗拉",
  "伽勒尔",
  "帕底亚",
];
export const generations = regions.map((region, i) => ({
  id: i + 1,
  region,
  name: `第${"一二三四五六七八九"[i]}世代`,
}));
export const typeLabels: Record<string, string> = {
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
  psychic: "超能力",
  bug: "虫",
  rock: "岩石",
  ghost: "幽灵",
  dragon: "龙",
  dark: "恶",
  steel: "钢",
  fairy: "妖精",
};
export const types = Object.keys(typeLabels);
export const number = (id: number) => "#" + String(id).padStart(4, "0");
export const speciesPath = (item: Pokemon) => `/pokemon/${item.slug}/`;
export const generationPath = (id: number) => `/generation/${id}/`;
export const typePath = (key: string) => `/type/${key}/`;
export const typeName = (key: string) => typeLabels[key] + "属性";
export type Variant = (typeof import("@/data/variants.json"))[number];
export const variantPath = (item: Variant) => `/variants/form/${item.slug}/`;
export const pokemonPixelPath = (item: Pokemon) =>
  `/pokemon-pixel/${item.id}.svg`;
export const variantPixelPath = (item: Variant, shiny = false) =>
  `/pokemon-pixel/forms/${item.id}${shiny ? "-shiny" : ""}.svg`;
