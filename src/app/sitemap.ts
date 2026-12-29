import type { MetadataRoute } from "next";
import { base } from "@/lib/site";
import {
  pokemon,
  generations,
  types,
  generationPath,
  typePath,
  speciesPath,
  pokemonPixelPath,
  variantPixelPath,
} from "@/lib/dex";
import variants from "@/data/variants.json";
import { variantGroups, variantGroupPath } from "@/lib/variants";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: base + "/" },
    ...generations.map(({ id }) => ({ url: base + generationPath(id) })),
    ...types.map((key) => ({ url: base + typePath(key) })),
    ...pokemon.map((item) => ({
      url: base + speciesPath(item),
      images: [base + pokemonPixelPath(item)],
    })),
    { url: base + "/variants/" },
    ...variantGroups.map((group) => ({ url: base + variantGroupPath(group) })),
    ...variants.map((item) => ({
      url: base + `/variants/form/${item.slug}/`,
      images: [base + variantPixelPath(item), base + variantPixelPath(item, true)],
    })),
  ];
}
