import type { ReactElement } from "react";
import { loadPost, loadPosts, loadTranslations } from "virtual:blog-posts";
import App from "./App.tsx";
import Index from "./pages/Index.tsx";
import type { I18n } from "./i18n/context.tsx";
import { loadSiteTexts, type SiteTexts } from "./i18n/texts.ts";
import { loadLanding, type LandingPage as LandingPageData } from "./landing/pages.ts";
import { resolveRoute, switcherPaths, type Route } from "./routes.ts";
import type { BlogPost as BlogPostData } from "./blog/types.ts";

export interface LoadedPage {
  /** La página completa, lista para renderizar o hidratar. */
  app: ReactElement;
  route: Route;
  t: SiteTexts;
  /** false: la ruta no existe y `app` es la página 404. */
  found: boolean;
  post: BlogPostData | null;
  landing: LandingPageData | null;
}

type Content = { page: ReactElement; post?: BlogPostData; landing?: LandingPageData } | null;

/**
 * Contenido de cada ruta. El inicio va en el JavaScript principal; las páginas de servicios, el blog y el 404 se
 * descargan solo al visitarlos (prerender.mjs los precarga con <link rel="modulepreload"> en el HTML de cada ruta).
 */
const loadContent = async (route: Route, texts: Promise<SiteTexts>): Promise<Content> => {
  const { lang } = route;
  switch (route.type) {
    case "home":
      return { page: <Index /> };
    case "landing": {
      const [landing, { default: LandingPage }] = await Promise.all([texts.then((t) => loadLanding(route.id, lang, t)), import("./pages/LandingPage.tsx")]);
      return { page: <LandingPage page={landing} />, landing };
    }
    case "blog-index": {
      const [posts, translations, { default: BlogIndex }] = await Promise.all([loadPosts(lang), loadTranslations(), import("./pages/BlogIndex.tsx")]);
      const untranslated = Object.values(translations).some((slugs) => !slugs[lang]);
      return { page: <BlogIndex posts={posts} untranslated={untranslated} /> };
    }
    case "blog-post": {
      const post = await loadPost(lang, route.slug);
      if (!post) return null;
      const [posts, { default: BlogPost }] = await Promise.all([loadPosts(lang), import("./pages/BlogPost.tsx")]);
      return { page: <BlogPost post={post} posts={posts} />, post };
    }
    default:
      return null;
  }
};

/** Carga una ruta con los textos de su idioma. La usan el navegador (main.tsx) y el prerender (entry-server.tsx). */
export const loadPage = async (pathname: string): Promise<LoadedPage> => {
  const route = resolveRoute(pathname);
  const texts = loadSiteTexts(route.lang);
  const [t, content] = await Promise.all([texts, loadContent(route, texts)]);
  const page = content?.page ?? (await import("./pages/NotFound.tsx").then(({ default: NotFound }) => <NotFound />));
  const i18n: I18n = { lang: route.lang, t, alternates: switcherPaths(route, content?.post?.translations) };
  return {
    app: <App i18n={i18n}>{page}</App>,
    route,
    t,
    found: content !== null,
    post: content?.post ?? null,
    landing: content?.landing ?? null,
  };
};
