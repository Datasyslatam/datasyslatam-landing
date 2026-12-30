import { DEFAULT_LANG, LANGS, LANGUAGES, type Lang } from "./config.ts";

/** Ruta de cada página comercial por idioma. La clave es el nombre de su archivo en src/landing/paginas/ y src/locales/<idioma>/paginas/. */
export const LANDING_ROUTES = {
  "consultoria-iso-9001": { es: "/servicios/consultoria-iso-9001", en: "/en/services/iso-9001-consulting" },
  "desarrollo-software-medida": { es: "/servicios/desarrollo-software-medida", en: "/en/services/custom-software-development" },
  "inteligencia-artificial-empresas": { es: "/servicios/inteligencia-artificial-empresas", en: "/en/services/artificial-intelligence-for-business" },
  "analitica-de-datos": { es: "/servicios/analitica-de-datos", en: "/en/services/data-analytics" },
  "digitalizacion-de-procesos": { es: "/servicios/digitalizacion-de-procesos", en: "/en/services/process-digitization" },
  "transformacion-digital": { es: "/servicios/transformacion-digital", en: "/en/services/digital-transformation" },
  "gobernanza-ti": { es: "/servicios/gobernanza-ti", en: "/en/services/it-governance" },
  "novix-erp": { es: "/producto/novix-erp", en: "/en/products/novix-erp" },
  governex: { es: "/producto/governex", en: "/en/products/governex" },
  edunexo: { es: "/producto/edunexo", en: "/en/products/edunexo" },
} satisfies Record<string, Record<Lang, string>>;

export type LandingId = keyof typeof LANDING_ROUTES;
export const LANDING_IDS = Object.keys(LANDING_ROUTES) as LandingId[];
/** Páginas de producto; las demás son de servicios. */
export const PRODUCT_IDS: readonly LandingId[] = ["novix-erp", "governex", "edunexo"];

/** Slug de cada artículo por idioma, según el slug en español. Lo genera vite-plugin-blog.ts. */
export type PostTranslations = Record<string, Partial<Record<Lang, string>>>;

export const homePath = (lang: Lang) => LANGUAGES[lang].prefix || "/";
export const blogPath = (lang: Lang) => `${LANGUAGES[lang].prefix}/blog`;
export const postPath = (lang: Lang, slug: string) => `${blogPath(lang)}/${slug}`;

/** Idioma de una ruta según su prefijo (/en, /en/...); sin prefijo, el predeterminado. */
export const langOfPath = (path: string): Lang =>
  LANGS.find((lang) => LANGUAGES[lang].prefix && (path === LANGUAGES[lang].prefix || path.startsWith(`${LANGUAGES[lang].prefix}/`))) ?? DEFAULT_LANG;

/**
 * Convierte un enlace interno escrito con la ruta en español ("/#contacto", "/servicios/...", "/blog/...") al idioma
 * de la página. Las anclas (#contacto) son iguales en todos los idiomas. Un artículo sin traducir conserva su enlace.
 */
export const localizeHref = (href: string, lang: Lang, posts?: PostTranslations): string => {
  if (lang === DEFAULT_LANG || !href.startsWith("/")) return href;
  const [, path, rest] = /^([^?#]*)(.*)$/.exec(href)!;
  if (path === "/") return homePath(lang) + rest;
  if (path === "/blog") return blogPath(lang) + rest;
  const landing = LANDING_IDS.find((id) => LANDING_ROUTES[id][DEFAULT_LANG] === path);
  if (landing) return LANDING_ROUTES[landing][lang] + rest;
  const slug = posts?.[path.replace(/^\/blog\//, "")]?.[lang];
  return slug ? postPath(lang, slug) + rest : href;
};
