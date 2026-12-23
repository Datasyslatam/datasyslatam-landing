import { LANGS, type Lang } from "./i18n/config";
import { LANDING_IDS, LANDING_ROUTES, blogPath, homePath, langOfPath, postPath, type LandingId } from "./i18n/paths";

export type Route = { lang: Lang } & (
  | { type: "home" }
  | { type: "landing"; id: LandingId }
  | { type: "blog-index" }
  | { type: "blog-post"; slug: string }
  | { type: "not-found" }
);

/** Rutas del sitio en cada idioma: inicio, páginas de servicios y producto, blog y artículos; todo lo demás es 404. */
export const resolveRoute = (pathname: string): Route => {
  const path = pathname.replace(/\/index\.html$/, "").replace(/\/+$/, "") || "/";
  const lang = langOfPath(path);
  if (path === homePath(lang)) return { lang, type: "home" };
  const id = LANDING_IDS.find((key) => LANDING_ROUTES[key][lang] === path);
  if (id) return { lang, type: "landing", id };
  if (path === blogPath(lang)) return { lang, type: "blog-index" };
  const slug = path.startsWith(`${blogPath(lang)}/`) ? path.slice(blogPath(lang).length + 1) : "";
  if (/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) return { lang, type: "blog-post", slug };
  return { lang, type: "not-found" };
};

/** La misma página en los demás idiomas. Un artículo solo aparece en los idiomas en que está traducido. */
export const equivalents = (route: Route, postSlugs: Partial<Record<Lang, string>> = {}): Partial<Record<Lang, string>> => {
  const paths: Partial<Record<Lang, string>> = {};
  for (const lang of LANGS) {
    if (route.type === "home") paths[lang] = homePath(lang);
    else if (route.type === "landing") paths[lang] = LANDING_ROUTES[route.id][lang];
    else if (route.type === "blog-index") paths[lang] = blogPath(lang);
    else if (route.type === "blog-post" && postSlugs[lang]) paths[lang] = postPath(lang, postSlugs[lang]);
  }
  return paths;
};

/** Destino de cada opción del selector de idioma: la página equivalente o, si no existe, el blog o el inicio de ese idioma. */
export const switcherPaths = (route: Route, postSlugs?: Partial<Record<Lang, string>>): Record<Lang, string> => {
  const paths = equivalents(route, postSlugs);
  const fallback = route.type === "blog-post" ? blogPath : homePath;
  return Object.fromEntries(LANGS.map((lang) => [lang, paths[lang] ?? fallback(lang)])) as Record<Lang, string>;
};
