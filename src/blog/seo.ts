import { DEFAULT_LANG, LANGS, LANGUAGES, type Lang } from "@/i18n/config";
import { homePath, blogPath, postPath } from "@/i18n/paths";
import type { SiteTexts } from "@/i18n/texts";
import type { LoadedPage } from "@/loadPage";
import { equivalents } from "@/routes";
import type { BlogPost } from "./types";
import type { LandingPage } from "@/landing/pages";

export const SITE_URL = "https://datasyslatam.com";
const SITE_NAME = "DataSys Latam Group";
const DEFAULT_IMAGE = `${SITE_URL}/og-image.jpg`;

/** Textos que solo van en el <head> y en los archivos para buscadores: no llegan al JavaScript del navegador. */
export type SeoTexts = typeof import("../locales/es/seo.json");

const esc = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const absolute = (path: string) => (path.startsWith("http") ? path : `${SITE_URL}${path}`);

interface PageMeta {
  lang: Lang;
  /** Título del feed RSS del blog en el idioma de la página. */
  rssTitle: string;
  /** La misma página en cada idioma en que existe (hreflang). */
  equivalents: Partial<Record<Lang, string>>;
  title: string;
  description: string;
  path: string;
  image: string;
  imageAlt: string;
  /** Medidas de la imagen al compartir; si se conocen, WhatsApp y Facebook muestran la vista previa desde el primer envío. */
  imageSize?: { width: number; height: number };
  keywords?: string[];
  type: "website" | "article";
  publishedTime?: string;
}

/**
 * Versiones de la página por idioma: cada una declara todas, incluida ella misma, y x-default es la del idioma
 * predeterminado. public/idioma.js las usa para llevar al visitante a su idioma preferido; por eso va después.
 */
const languageTags = (paths: PageMeta["equivalents"], lang: Lang) => {
  const available = LANGS.filter((l) => paths[l]);
  if (available.length < 2) return [];
  return [
    ...available.map((l) => `<link rel="alternate" hreflang="${l}" href="${esc(absolute(paths[l]!))}" />`),
    paths[DEFAULT_LANG] ? `<link rel="alternate" hreflang="x-default" href="${esc(absolute(paths[DEFAULT_LANG]))}" />` : "",
    ...available.filter((l) => l !== lang).map((l) => `<meta property="og:locale:alternate" content="${LANGUAGES[l].ogLocale}" />`),
    lang === DEFAULT_LANG ? `<script src="/idioma.js"></script>` : "",
  ];
};

const renderTags = (m: PageMeta) =>
  [
    `<title>${esc(m.title)}</title>`,
    `<meta name="description" content="${esc(m.description)}" />`,
    m.keywords?.length ? `<meta name="keywords" content="${esc(m.keywords.join(", "))}" />` : "",
    `<link rel="canonical" href="${esc(absolute(m.path))}" />`,
    ...languageTags(m.equivalents, m.lang),
    `<link rel="alternate" type="application/rss+xml" title="${esc(m.rssTitle)}" href="${blogPath(m.lang)}/rss.xml" />`,
    `<meta property="og:type" content="${m.type}" />`,
    `<meta property="og:locale" content="${LANGUAGES[m.lang].ogLocale}" />`,
    `<meta property="og:site_name" content="${SITE_NAME}" />`,
    `<meta property="og:url" content="${esc(absolute(m.path))}" />`,
    `<meta property="og:title" content="${esc(m.title)}" />`,
    `<meta property="og:description" content="${esc(m.description)}" />`,
    `<meta property="og:image" content="${esc(absolute(m.image))}" />`,
    m.imageSize ? `<meta property="og:image:width" content="${m.imageSize.width}" />` : "",
    m.imageSize ? `<meta property="og:image:height" content="${m.imageSize.height}" />` : "",
    `<meta property="og:image:alt" content="${esc(m.imageAlt)}" />`,
    m.publishedTime ? `<meta property="article:published_time" content="${m.publishedTime}" />` : "",
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(m.title)}" />`,
    `<meta name="twitter:description" content="${esc(m.description)}" />`,
    `<meta name="twitter:image" content="${esc(absolute(m.image))}" />`,
    `<meta name="twitter:image:alt" content="${esc(m.imageAlt)}" />`,
  ]
    .filter(Boolean)
    .join("\n    ");

/** Imagen del inicio al compartir. La principal tiene textos en español: los demás idiomas usan la de la marca. */
const HOME_IMAGE: Partial<Record<Lang, string>> = { es: "/og-consultoria-iso-9001.jpg" };

/** Etiquetas de <head> propias de cada página (título, descripción, canonical, hreflang, Open Graph); null en el 404. */
export const buildHead = ({ route, t, post, landing }: LoadedPage, seo: SeoTexts): string | null => {
  const base = { lang: route.lang, rssTitle: t.seo.rssTitle, equivalents: equivalents(route, post?.translations) };
  if (route.type === "home") {
    return renderTags({
      ...base,
      title: seo.home.title,
      description: seo.home.description,
      path: homePath(route.lang),
      image: HOME_IMAGE[route.lang] ?? DEFAULT_IMAGE,
      imageAlt: seo.home.imageAlt,
      imageSize: { width: 1200, height: 630 },
      keywords: seo.home.keywords,
      type: "website",
    });
  }
  if (landing) {
    // Las imágenes para redes con textos son del español; las demás versiones comparten la foto del héroe.
    const share = route.lang === DEFAULT_LANG ? landing.shareImage : undefined;
    return renderTags({
      ...base,
      title: landing.metaTitle,
      description: landing.metaDescription,
      path: landing.path,
      image: share?.src ?? landing.heroImage,
      imageAlt: share?.alt ?? landing.heroImageAlt,
      imageSize: share,
      keywords: landing.metaKeywords,
      type: "website",
    });
  }
  if (route.type === "blog-index") {
    return renderTags({
      ...base,
      title: `${t.seo.blogTitle} | ${SITE_NAME}`,
      description: t.blog.description,
      path: blogPath(route.lang),
      image: DEFAULT_IMAGE,
      imageAlt: t.seo.blogImageAlt,
      type: "website",
    });
  }
  if (post) {
    return renderTags({
      ...base,
      title: `${post.title} | ${SITE_NAME}`,
      description: post.description,
      path: postPath(route.lang, post.slug),
      image: post.image,
      imageAlt: post.imageAlt,
      type: "article",
      publishedTime: post.date,
    });
  }
  return null;
};

const homeCrumb = (t: SiteTexts, lang: Lang) => ({ "@type": "ListItem", position: 1, name: t.common.home, item: absolute(homePath(lang)) });

/** Datos estructurados del artículo: BlogPosting + migas de pan (+ FAQPage si tiene preguntas). */
export const articleJsonLd = (post: BlogPost, t: SiteTexts, lang: Lang) => {
  const url = absolute(postPath(lang, post.slug));
  const graph: Record<string, unknown>[] = [
    {
      "@type": "BlogPosting",
      "@id": `${url}#articulo`,
      headline: post.title,
      description: post.description,
      image: absolute(post.image),
      datePublished: post.date,
      dateModified: post.updated ?? post.date,
      inLanguage: LANGUAGES[lang].locale,
      keywords: post.keywords.join(", "),
      mainEntityOfPage: url,
      author: { "@type": "Person", name: post.author },
      publisher: { "@id": `${SITE_URL}/#organizacion` },
      citation: post.sources.map((s) => s.url),
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        homeCrumb(t, lang),
        { "@type": "ListItem", position: 2, name: t.nav.blog, item: absolute(blogPath(lang)) },
        { "@type": "ListItem", position: 3, name: post.title, item: url },
      ],
    },
  ];
  if (post.faq.length) {
    graph.push({
      "@type": "FAQPage",
      mainEntity: post.faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
    });
  }
  return { "@context": "https://schema.org", "@graph": graph };
};

/** Datos estructurados de una página comercial: el servicio o el software, las migas de pan y sus preguntas frecuentes. */
export const landingJsonLd = (page: LandingPage, t: SiteTexts, lang: Lang) => {
  const url = `${SITE_URL}${page.path}`;
  const main =
    page.schema.type === "Service"
      ? {
          "@type": "Service",
          "@id": `${url}#servicio`,
          name: page.schema.name,
          serviceType: page.schema.serviceType,
          description: page.metaDescription,
          url,
          provider: { "@id": `${SITE_URL}/#organizacion` },
          areaServed: [
            { "@type": "City", name: "Barranquilla" },
            { "@type": "Country", name: "Colombia" },
            { "@type": "Place", name: t.seo.region },
          ],
          ...(page.schema.offers && {
            hasOfferCatalog: {
              "@type": "OfferCatalog",
              name: page.schema.name,
              itemListElement: page.schema.offers.map((o) => ({
                "@type": "Offer",
                itemOffered: { "@type": "Service", name: o.name, description: o.description, provider: { "@id": `${SITE_URL}/#organizacion` } },
              })),
            },
          }),
        }
      : {
          "@type": "SoftwareApplication",
          "@id": `${url}#software`,
          name: page.schema.name,
          applicationCategory: page.schema.category,
          description: page.metaDescription,
          url,
          image: absolute(page.heroImage),
          publisher: { "@id": `${SITE_URL}/#organizacion` },
        };
  return {
    "@context": "https://schema.org",
    "@graph": [
      main,
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          homeCrumb(t, lang),
          { "@type": "ListItem", position: 2, name: page.breadcrumb, item: url },
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: page.faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
      },
    ],
  };
};
