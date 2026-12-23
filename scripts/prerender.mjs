// Después del build: genera el HTML de cada página en cada idioma (inicio, servicios, blog y cada artículo),
// el sitemap, el feed RSS y llms.txt. Así Google y los rastreadores de IA (que no ejecutan
// JavaScript) leen todo el contenido.
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const SITE_URL = "https://datasyslatam.com";
const root = fileURLToPath(new URL("..", import.meta.url));
const dist = `${root}dist`;
const ssrDir = `${root}dist-ssr`;

const site = await import(pathToFileURL(`${ssrDir}/entry-server.js`).href);
const { DEFAULT_LANG, LANGS, LANGUAGES, blogPath, fill, homePath, landingSummaries, loadPost, loadPosts, loadSiteTexts, pagesOf, postPath, render, routeModules, seoTexts } = site;

const template = await readFile(`${dist}/index.html`, "utf8");
const placeholder = '<div id="root"></div>';
const htmlTag = `<html lang="${DEFAULT_LANG}">`;
const headBlock = /<!-- page-meta:start[\s\S]*?<!-- page-meta:end -->/;
const jsonLdBlock = /(<script type="application\/ld\+json">)([\s\S]*?)(<\/script>)/;
if (!template.includes(placeholder)) throw new Error(`No se encontró ${placeholder} en dist/index.html`);
if (!template.includes(htmlTag)) throw new Error(`No se encontró ${htmlTag} en dist/index.html`);
if (!headBlock.test(template)) throw new Error("No se encontró el bloque <!-- page-meta --> en dist/index.html");

const escXml = (value) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const today = new Date().toISOString().slice(0, 10);

/** Páginas de cada idioma: [{ path, lastmod, priority, equivalents }]. */
const pages = Object.fromEntries(await Promise.all(LANGS.map(async (lang) => [lang, await pagesOf(lang, today)])));

// El catálogo de servicios de los datos estructurados de index.html debe enlazar cada página de servicio.
const missing = (await landingSummaries(DEFAULT_LANG)).filter((p) => !p.product && !template.includes(`"url": "${SITE_URL}${p.path}"`));
if (missing.length) throw new Error(`Agregue al hasOfferCatalog de index.html: ${missing.map((p) => p.path).join(", ")}`);

/** Plantilla de cada idioma: idioma del documento y datos estructurados de la empresa. */
const templates = Object.fromEntries(
  LANGS.map((lang) => {
    if (lang === DEFAULT_LANG) return [lang, template];
    const localized = template.replace(jsonLdBlock, (_, open, json, close) => `${open}${site.organizationJsonLd(JSON.parse(json), lang)}${close}`);
    return [lang, localized.replace(htmlTag, `<html lang="${lang}">`)];
  }),
);

// Las páginas de servicios, el blog y el 404 cargan su JavaScript aparte del principal (src/loadPage.tsx). Para que no
// esperen a que el principal se ejecute, cada HTML lo pide desde el inicio con <link rel="modulepreload">.
const manifestFile = `${dist}/.vite/manifest.json`;
const manifest = JSON.parse(await readFile(manifestFile, "utf8"));
const preloadTags = (route, page) => {
  const files = new Set();
  const visit = (key) => {
    const chunk = manifest[key];
    if (!chunk) throw new Error(`No se encontró ${key} en el manifiesto de Vite`);
    if (chunk.isEntry || files.has(chunk.file)) return;
    files.add(chunk.file);
    (chunk.imports ?? []).forEach(visit);
  };
  routeModules(route).forEach(visit);
  // Vite ya precarga desde index.html los módulos compartidos con el principal: no se repiten.
  return [...files]
    .filter((file) => !page.includes(`href="/${file}"`))
    .map((file) => `<link rel="modulepreload" crossorigin href="/${file}">`)
    .join("\n    ");
};
const withPreloads = (page, route) => {
  const tags = preloadTags(route, page);
  return tags ? page.replace("</head>", () => `    ${tags}\n  </head>`) : page;
};

for (const { path } of LANGS.flatMap((lang) => pages[lang])) {
  const { html, head, lang } = await render(path);
  // Reemplazos con función: el texto de las páginas puede traer "$", que replace() interpretaría.
  const page = templates[lang].replace(placeholder, () => `<div id="root">${html}</div>`).replace(headBlock, () => head);
  const file = path === "/" ? `${dist}/index.html` : `${dist}${path}/index.html`;
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, withPreloads(page, path));
}

// 404.html: serve lo entrega con estado 404 real para cualquier ruta que no exista. Es uno solo, en español: en las
// rutas de otro idioma, src/main.tsx lo muestra en ese idioma.
const notFound = await render("/pagina-no-encontrada");
await writeFile(
  `${dist}/404.html`,
  withPreloads(
    template
      .replace(placeholder, () => `<div id="root">${notFound.html}</div>`)
      .replace(headBlock, "<title>Página no encontrada | DataSys Latam Group</title>")
      .replace(/<meta name="robots" content="[^"]*" \/>/, '<meta name="robots" content="noindex" />'),
    "/pagina-no-encontrada",
  ),
);
// El manifiesto solo sirve para el prerender: no se publica.
await rm(`${dist}/.vite`, { recursive: true, force: true });

// Sitemap: cada página declara sus versiones en los demás idiomas (las mismas que las etiquetas hreflang).
const alternateLinks = (equivalents) => {
  const langs = LANGS.filter((lang) => equivalents[lang]);
  if (langs.length < 2) return "";
  const link = (hreflang, path) => `    <xhtml:link rel="alternate" hreflang="${hreflang}" href="${SITE_URL}${path}" />\n`;
  return langs.map((lang) => link(lang, equivalents[lang])).join("") + (equivalents[DEFAULT_LANG] ? link("x-default", equivalents[DEFAULT_LANG]) : "");
};
await writeFile(
  `${dist}/sitemap.xml`,
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${LANGS.flatMap((lang) => pages[lang])
    .map((p) => `  <url>\n    <loc>${SITE_URL}${p.path}</loc>\n${alternateLinks(p.equivalents)}    <lastmod>${p.lastmod}</lastmod>\n    <priority>${p.priority}</priority>\n  </url>`)
    .join("\n")}\n</urlset>\n`,
);

for (const lang of LANGS) {
  const posts = await loadPosts(lang);
  const blog = blogPath(lang);
  await writeFile(
    `${dist}${blog}/rss.xml`,
    `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">\n<channel>\n  <title>${escXml((await loadSiteTexts(lang)).seo.rssTitle)}</title>\n  <link>${SITE_URL}${blog}</link>\n  <atom:link href="${SITE_URL}${blog}/rss.xml" rel="self" type="application/rss+xml" />\n  <description>${escXml(seoTexts(lang).rssDescription)}</description>\n  <language>${LANGUAGES[lang].locale.toLowerCase()}</language>\n${posts
      .slice(0, 30)
      .map((p) => {
        const url = `${SITE_URL}${postPath(lang, p.slug)}`;
        return `  <item>\n    <title>${escXml(p.title)}</title>\n    <link>${url}</link>\n    <guid>${url}</guid>\n    <pubDate>${new Date(`${p.date}T12:00:00Z`).toUTCString()}</pubDate>\n    <description>${escXml(p.description)}</description>\n  </item>`;
      })
      .join("\n")}\n</channel>\n</rss>\n`,
  );
}

// Base de conocimiento del asistente del sitio (server/chat.mjs): el texto publicado de la página de inicio y un
// resumen de cada artículo. Se genera en cada build y en cada idioma, así el asistente nunca responde con información vieja.
const ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', "#39": "'", nbsp: " " };
const htmlToText = (html) =>
  html
    .replace(/<(script|style|svg|noscript)[\s\S]*?<\/\1>/gi, "")
    .replace(/<h[1-3][^>]*>/gi, "\n\n## ")
    .replace(/<h[4-6][^>]*>/gi, "\n\n### ")
    .replace(/<li[^>]*>/gi, "\n- ")
    .replace(/<\/(p|div|section|article|header|footer|ul|ol|h[1-6]|dd|dt|blockquote)>/gi, "\n")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&(#\d+|#x[0-9a-f]+|\w+);/gi, (m, e) =>
      e[0] === "#" ? String.fromCodePoint(e[1] === "x" ? parseInt(e.slice(2), 16) : Number(e.slice(1))) : (ENTITIES[e] ?? m),
    )
    .replace(/[ \t]+/g, " ")
    .replace(/ *\n */g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

/** Texto publicado del sitio en un idioma: inicio, páginas de servicios y resumen de cada artículo. */
const knowledgeOf = async (lang) => {
  const { knowledge: labels } = seoTexts(lang);
  const home = await render(homePath(lang));
  // Las páginas de servicios y producto también alimentan al asistente: sin el menú ni el pie, que ya trae el inicio.
  const landingTexts = await Promise.all(
    (await landingSummaries(lang)).map(async ({ path }) => {
      const { html } = await render(path);
      const main = /<main[^>]*>([\s\S]*)<\/main>/.exec(html)?.[1] ?? html;
      return `### ${labels.page} ${path}\n${htmlToText(main.replace(/<section id="contacto"[\s\S]*?<\/section>/, ""))}`;
    }),
  );
  const articles = await Promise.all(
    (await loadPosts(lang)).map(async (meta) => {
      const post = await loadPost(lang, meta.slug);
      const summary = new RegExp(`<h2[^>]*>\\s*${labels.summaryHeading}\\s*</h2>([\\s\\S]*?)(<h2|$)`, "i").exec(post?.html ?? "")?.[1] ?? "";
      return [
        `### ${meta.title}`,
        fill(labels.articleInfo, { path: postPath(lang, meta.slug), author: meta.author, date: meta.date }),
        meta.description,
        summary ? `${labels.keyPoints}\n${htmlToText(summary)}` : "",
        post?.faq?.length ? `${labels.faq}\n${post.faq.map((f) => `- ${f.q} ${f.a}`).join("\n")}` : "",
      ]
        .filter(Boolean)
        .join("\n");
    }),
  );
  return [
    `# ${fill(labels.title, { url: SITE_URL + LANGUAGES[lang].prefix, date: today })}`,
    "",
    `## ${labels.home}`,
    htmlToText(home.html),
    "",
    `## ${labels.pages}`,
    landingTexts.join("\n\n"),
    "",
    `## ${labels.articles}`,
    articles.join("\n\n") || labels.noArticles,
  ].join("\n");
};

// llms.txt (https://llmstxt.org): índice del sitio para asistentes de IA, con un enlace y una línea por página.
// llms-full.txt es el mismo texto publicado que usa el asistente del sitio, para leerlo de una sola vez.
// El idioma predeterminado va en la raíz y los demás en su carpeta (/en/llms.txt).
const llmsLink = (path, title, description) => `- [${title}](${SITE_URL}${path}): ${description}`;
const llmsOf = async (lang) => {
  const { llms: labels } = seoTexts(lang);
  const summaries = await landingSummaries(lang);
  const link = (p) => llmsLink(p.path, p.title, p.description);
  return [
    "# DataSys Latam Group",
    "",
    `> ${labels.summary}`,
    "",
    fill(labels.contact, { url: `${SITE_URL}${homePath(lang)}#autodiagnostico` }),
    "",
    `## ${labels.services}`,
    ...summaries.filter((p) => !p.product).map(link),
    "",
    `## ${labels.product}`,
    ...summaries.filter((p) => p.product).map(link),
    "",
    "## Blog",
    ...(await loadPosts(lang)).map((p) => llmsLink(postPath(lang, p.slug), p.title, p.description)),
    "",
    "## Optional",
    llmsLink(`${LANGUAGES[lang].prefix}/llms-full.txt`, labels.fullTitle, labels.fullText),
    ...LANGS.filter((other) => other !== lang).map((other) =>
      llmsLink(`${LANGUAGES[other].prefix}/llms.txt`, seoTexts(other).llms.languageTitle, seoTexts(other).llms.languageText),
    ),
  ].join("\n");
};

await mkdir(`${root}dist-server`, { recursive: true });
for (const lang of LANGS) {
  const knowledge = await knowledgeOf(lang);
  await writeFile(`${root}dist-server/knowledge${lang === DEFAULT_LANG ? "" : `.${lang}`}.md`, `${knowledge}\n`);
  await writeFile(`${dist}${LANGUAGES[lang].prefix}/llms.txt`, `${await llmsOf(lang)}\n`);
  await writeFile(`${dist}${LANGUAGES[lang].prefix}/llms-full.txt`, `${knowledge}\n`);
}

await rm(ssrDir, { recursive: true, force: true });
const totals = await Promise.all(LANGS.map(async (lang) => `${lang}: ${pages[lang].length} páginas, ${(await loadPosts(lang)).length} artículos`));
console.log(`Prerender listo (${totals.join(" · ")}), sitemap.xml, rss.xml y llms.txt`);
