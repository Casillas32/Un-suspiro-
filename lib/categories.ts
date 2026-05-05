import type { Season } from "@/lib/types";

export const CATEGORY_SLUGS = ["navidad", "halloween", "bisuteria", "aceites_esenciales"] as const;

export type CategorySlug = (typeof CATEGORY_SLUGS)[number];

export type CategoryConfig = {
  slug: CategorySlug;
  season: Season;
  title: string;
  tagline: string;
  themeClass: string;
};

export const SHOP_CATEGORIES: CategoryConfig[] = [
  {
    slug: "navidad",
    season: "navidad",
    title: "Navidad",
    tagline: "Decoración, fieltro y detalles que huelen a hogar en diciembre.",
    themeClass: "theme-navidad",
  },
  {
    slug: "halloween",
    season: "halloween",
    title: "Halloween",
    tagline: "Piezas con espíritu: calabazas, fantasmas y mucho estilo.",
    themeClass: "theme-halloween",
  },
  {
    slug: "bisuteria",
    season: "bisuteria",
    title: "Bisutería",
    tagline: "Complementos únicos para brillar en cualquier ocasión.",
    themeClass: "theme-bisuteria",
  },
  {
    slug: "aceites_esenciales",
    season: "aceites_esenciales",
    title: "Aceites esenciales",
    tagline: "Aromas naturales para tu rutina y tu espacio.",
    themeClass: "theme-aceites",
  },
];

export function isCategorySlug(value: string): value is CategorySlug {
  return (CATEGORY_SLUGS as readonly string[]).includes(value);
}

export function getCategoryBySlug(slug: string): CategoryConfig | undefined {
  return SHOP_CATEGORIES.find((c) => c.slug === slug);
}

/** Tema visual para la ficha de producto según su categoría en BD */
export function themeClassForSeason(season: string): string {
  const map: Record<string, string> = {
    navidad: "theme-navidad",
    halloween: "theme-halloween",
    bisuteria: "theme-bisuteria",
    aceites_esenciales: "theme-aceites",
    dia_de_muertos: "theme-halloween",
    san_valentin: "theme-bisuteria",
    otros: "theme-default",
  };
  return map[season] ?? "theme-default";
}
