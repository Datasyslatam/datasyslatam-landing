import { renderToString } from "react-dom/server";
import { loadPost, loadPosts } from "virtual:blog-posts";
import { loadPage } from "./loadPage.tsx";
import { equivalents, resolveRoute } from "./routes.ts";
import { SITE_URL, buildHead, type SeoTexts } from "./blog/seo.ts";
import { DEFAULT_LANG, LANGS, LANGUAGES, type Lang } from "./i18n/config.ts";
import { mergeContent } from "./i18n/merge.ts";
import { LANDING_IDS, LANDING_ROUTES, blogPath, homePath, localizeHref, postPath } from "./i18n/paths.ts";
import { fill, loadSiteTexts } from "./i18n/texts.ts";
import { LANDING_FILES, loadLanding } from "./landing/pages.ts";

export { DEFAULT_LANG, LANGS, LANGUAGES, blogPath, fill, homePath, loadPost, loadPosts, loadSiteTexts, postPath };

// Falla el build si las páginas comerciales de src/landing/paginas/ no coinciden con las rutas de src/i18n/paths.ts.
const unmatched = [...LANDING_FILES.filter((file) => !(file in LANDING_ROUTES)), ...LANDING_IDS.filter((id) => !LANDING_FILES.includes(id))];
if (unmatched.length) throw new Error(`Páginas sin su par entre src/landing/paginas/ y LANDING_ROUTES (src/i18n/paths.ts): ${unmatched.join(", ")}`);

const SEO = import.meta.glob<SeoTexts>("./locales/*/seo.json", { eager: true, import: "default" });
const ORGANIZATION = import.meta.glob("./locales/*/organizacion.json", { eager: true, import: "default" });

export const seoTexts = (lang: Lang) => SEO[`./locales/${lang}/seo.json`];

/** Resumen de cada página de servicio o producto para llms.txt (índice para asistentes de IA). */
export const landingSummaries = async (lang: Lang) => {
  const t = await loadSiteTexts(lang);
  return Promise.all(
    LANDING_IDS.map(async (id) => {
      const p = await loadLanding(id, lang, t);
      const product = p.schema.type !== "Service";
      return { path: p.path, title: product ? `${p.schema.name}: ${p.h1[0].toLowerCase()}${p.h1.slice(1)}` : p.h1, description: p.metaDescription, product };
    }),
  );
};

/** Todas las páginas de un idioma, en el orden del sitemap, con sus equivalentes en los demás idiomas. */
export const pagesOf = async (lang: Lang, today: string) => {
  const posts = await loadPosts(lang);
  const page = (path: string, lastmod: string, priority: string, slugs?: Partial<Record<Lang, string>>) => ({
    path,
    lastmod,
    priority,
    equivalents: equivalents(resolveRoute(path), slugs),
  });
  return [
    page(homePath(lang), today, "1.0"),
    ...LANDING_IDS.map((id) => page(LANDING_ROUTES[id][lang], today, "0.9")),
    page(blogPath(lang), posts[0]?.date ?? today, "0.8"),
    ...posts.map((p) => page(postPath(lang, p.slug), p.updated ?? p.date, "0.7", p.translations)),
  ];
};

/** Datos estructurados de la empresa (los de index.html) con los textos y los enlaces de otro idioma. */
export const organizationJsonLd = (jsonLd: { "@graph": [never, ...unknown[]] }, lang: Lang) => {
  const texts = ORGANIZATION[`./locales/${lang}/organizacion.json`];
  if (!texts) throw new Error(`Falta src/locales/${lang}/organizacion.json`);
  const [organization, ...rest] = jsonLd["@graph"];
  const merged = JSON.stringify({ ...jsonLd, "@graph": [mergeContent(organization, texts as never, "organizacion.json"), ...rest] });
  return merged.replace(new RegExp(`"${SITE_URL}(/[^"#]+)(#[^"]*)?"`, "g"), (_, path: string, hash = "") => `"${SITE_URL}${localizeHref(path, lang)}${hash}"`);
};

/** Archivos fuente que cada ruta descarga aparte del JavaScript principal (prerender.mjs los precarga). */
export const routeModules = (pathname: string): string[] => {
  const route = resolveRoute(pathname);
  const texts = `src/locales/${route.lang}/sitio.json`;
  if (route.type === "landing") {
    return [texts, "src/pages/LandingPage.tsx", `src/landing/paginas/${route.id}.ts`, `src/locales/${route.lang}/paginas/${route.id}.json`];
  }
  if (route.type === "blog-index") return [texts, "src/pages/BlogIndex.tsx"];
  if (route.type === "blog-post") return [texts, "src/pages/BlogPost.tsx"];
  if (route.type === "not-found") return [texts, "src/pages/NotFound.tsx"];
  return [texts];
};

/**
 * Renderiza una ruta a HTML para que buscadores y asistentes de IA la lean sin ejecutar JavaScript.
 * `head` trae las etiquetas propias de la página (título, descripción, canonical, hreflang, Open Graph) o null en el 404.
 */
export const render = async (pathname: string) => {
  const page = await loadPage(pathname);
  return { html: renderToString(page.app), head: buildHead(page, seoTexts(page.route.lang)), lang: page.route.lang };
};
