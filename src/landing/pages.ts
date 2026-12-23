// Páginas comerciales (landing pages) orientadas a palabras clave de compra. Cada una genera su HTML prerenderizado,
// sus metadatos, sus datos estructurados (Service o SoftwareApplication, migas de pan y FAQPage) y entra al sitemap.
// Todo el contenido sale de información ya publicada en el sitio: no se inventan cifras, clientes ni testimonios.
//
// Cada página tiene su estructura en paginas/<id>.ts y sus textos en src/locales/<idioma>/paginas/<id>.json. Ambos se
// descargan solo al visitarla: así su contenido no pesa en el JavaScript del inicio ni de las demás páginas.
// Las rutas de cada idioma están en src/i18n/paths.ts.
import { loadTranslations } from "virtual:blog-posts";
import type { Lang } from "@/i18n/config";
import { mergeContent } from "@/i18n/merge";
import { LANDING_ROUTES, localizeHref, type LandingId, type PostTranslations } from "@/i18n/paths";
import type { SiteTexts } from "@/i18n/texts";
import type { LandingPage, LandingStructure } from "./types";

export type * from "./types";

const STRUCTURES = import.meta.glob<LandingStructure>("./paginas/*.ts", { import: "default" });
const TEXTS = import.meta.glob<Record<string, unknown>>("../locales/*/paginas/*.json", { import: "default" });

/** Archivos de estructura existentes; entry-server.tsx comprueba que coincidan con LANDING_ROUTES. */
export const LANDING_FILES = Object.keys(STRUCTURES).map((file) => file.slice(file.lastIndexOf("/") + 1, -3));

/** Marcador de los textos para la respuesta sobre precios, que es común a varias páginas (common.priceAnswer en sitio.json). */
const PRICE_MARK = "@precio";

/** Lleva los enlaces internos al idioma de la página y completa los textos comunes. */
const resolve = (value: unknown, key: string, lang: Lang, t: SiteTexts, posts: PostTranslations): unknown => {
  if (value === PRICE_MARK) return t.common.priceAnswer;
  if (key === "href") return localizeHref(value as string, lang, posts);
  // Accesos rápidos: en los textos son { ancla: rótulo }.
  if (key === "quickNav") return Object.entries(value as Record<string, string>);
  if (Array.isArray(value)) return value.map((item) => resolve(item, "", lang, t, posts));
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, resolve(v, k, lang, t, posts)]));
  return value;
};

/** Descarga una página comercial en un idioma: su estructura con los textos de ese idioma. */
export const loadLanding = async (id: LandingId, lang: Lang, t: SiteTexts): Promise<LandingPage> => {
  const [structure, texts, posts] = await Promise.all([
    STRUCTURES[`./paginas/${id}.ts`](),
    TEXTS[`../locales/${lang}/paginas/${id}.json`](),
    loadTranslations(),
  ]);
  const merged = mergeContent(structure as never, texts as never, id);
  return { ...(resolve(merged, "", lang, t, posts) as LandingPage), id, path: LANDING_ROUTES[id][lang] };
};
