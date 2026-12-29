import type { Metadata } from "next";
import Link from "next/link";

export const base = "https://pokedexatlas.dpdns.org";
export const brand = "Pokédex Atlas";
export const website = base + "/#website";

export function pageMeta(
  title: string,
  description: string,
  path: string,
  image = "/atlas.png",
  alt = "Pokédex Atlas 全国宝可梦图鉴",
): Metadata {
  const url = base + path;
  const dimensions =
    image === "/atlas.png"
      ? { width: 1200, height: 630, type: "image/png" }
        : image.endsWith(".svg")
          ? { width: 475, height: 475, type: "image/svg+xml" }
          : { width: 475, height: 475, type: "image/webp" };
  const fullTitle = title + " | " + brand;
  return {
    title: fullTitle,
    description,
    alternates: { canonical: url },
    openGraph: {
      title: fullTitle,
      description,
      url,
      type: "website",
      siteName: brand,
      locale: "zh_CN",
      images: [{ url: base + image, alt, ...dimensions }],
    },
    twitter: {
      card: image === "/atlas.png" ? "summary_large_image" : "summary",
      title: fullTitle,
      description,
      images: [{ url: base + image, alt }],
    },
    robots: { index: true, follow: true, "max-image-preview": "large" },
  };
}

export function Schema({ data }: { data: Record<string, unknown>[] }) {
  const json = JSON.stringify({
    "@context": "https://schema.org",
    "@graph": data,
  });
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: json.replace(/</g, "\\u003c") }}
    />
  );
}

export function Breadcrumbs({
  trail,
}: {
  trail: { name: string; path: string }[];
}) {
  const parts = [{ name: "全国图鉴", path: "/" }, ...trail];
  return (
    <nav aria-label="面包屑导航" className="crumbs">
      <Schema
        data={[
          {
            "@type": "BreadcrumbList",
            itemListElement: parts.map(({ name, path }, i) => ({
              "@type": "ListItem",
              position: i + 1,
              name,
              item: base + path,
            })),
          },
        ]}
      />
      {parts.map(({ name, path }, i) =>
        i === parts.length - 1 ? (
          <span key={path} aria-current="page">
            {name}
          </span>
        ) : (
          <Link key={path} prefetch={false} href={path}>
            {name}
          </Link>
        ),
      )}
    </nav>
  );
}
