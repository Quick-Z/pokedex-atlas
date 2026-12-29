import type { MetadataRoute } from "next";
import { base } from "@/lib/site";
import {
  pokemon,
  generations,
  types,
  generationPath,
  typePath,
  speciesPath,
} from "@/lib/dex";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: base + "/" },
    ...generations.map(({ id }) => ({ url: base + generationPath(id) })),
    ...types.map((key) => ({ url: base + typePath(key) })),
    ...pokemon.map((item) => ({
      url: base + speciesPath(item),
      images: [base + item.image],
    })),
  ];
}
