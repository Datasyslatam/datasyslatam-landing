// Convierte los artículos de content/blog/*.md (frontmatter YAML + Markdown) en módulos
// virtuales durante el build. El listado solo lleva metadatos; cada artículo es un chunk
// aparte que se carga bajo demanda, así el JavaScript del sitio no crece con el blog.
//
// Traducciones: content/blog/<idioma>/<mismo nombre de archivo>.md, con slug, título, descripción, palabras clave, texto
// de la imagen, preguntas y cuerpo propios. La fecha, el autor, el área, la portada y las fuentes salen del original.
// Un artículo sin traducir se publica solo en español: no hace falta traducirlo para que el build pase.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { basename, join, resolve } from "node:path";
import { Marked } from "marked";
import { parse as parseYaml } from "yaml";
import type { Plugin } from "vite";
import { DEFAULT_LANG, LANGS, type Lang } from "./src/i18n/config.ts";
import type { BlogArea, BlogPost } from "./src/blog/types.ts";

const INDEX_ID = "virtual:blog-posts";
const LIST_PREFIX = "virtual:blog-list/";
const POST_PREFIX = "virtual:blog-post/";
const TRANSLATIONS_ID = "virtual:blog-translations";
const RESOLVED_PREFIX = "\0";
const WORDS_PER_MINUTE = 200;
const SITE_HOST = "datasyslatam.com";

const escapeAttr = (value: string) => value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

const markdown = new Marked({ gfm: true });
markdown.use({
  renderer: {
    // Enlaces externos en pestaña nueva; los internos (/#autodiagnostico, /blog/...) normales.
    link({ href, title, tokens }) {
      const text = this.parser.parseInline(tokens);
      const external = /^https?:\/\//i.test(href) && !href.includes(SITE_HOST);
      const titleAttr = title ? ` title="${escapeAttr(title)}"` : "";
      const externalAttrs = external ? ' target="_blank" rel="noopener noreferrer"' : "";
      return `<a href="${escapeAttr(href)}"${titleAttr}${externalAttrs}>${text}</a>`;
    },
    // La página ya tiene el H1 (título del artículo): cualquier # del cuerpo baja a H2.
    heading({ tokens, depth }) {
      const level = Math.max(depth, 2);
      return `<h${level}>${this.parser.parseInline(tokens)}</h${level}>\n`;
    },
  },
});

// El contenido pasa por revisión humana, pero se bloquea cualquier HTML ejecutable por si acaso.
const FORBIDDEN = /<script|<iframe|<object|<embed|javascript:|\son[a-z]+\s*=/i;

const required = (data: Record<string, unknown>, key: string, file: string) => {
  const value = data[key];
  if (typeof value !== "string" || !value.trim()) {
    throw new Error(`[blog] ${file}: falta el campo "${key}" en el frontmatter`);
  }
  return value.trim();
};

const AREAS: BlogArea[] = ["gestion", "tecnologia", "analitica"];

/** Área del artículo: la del frontmatter o, si no la tiene, la de su tema en el calendario del asistente. */
const areaOf = (data: Record<string, unknown>, topicAreas: Map<string, BlogArea>): BlogArea => {
  if (AREAS.includes(data.area as BlogArea)) return data.area as BlogArea;
  return topicAreas.get(String(data.topic ?? "")) ?? "gestion";
};

const readTopicAreas = (file: string) => {
  const areas = new Map<string, BlogArea>();
  if (!existsSync(file)) return areas;
  for (const t of JSON.parse(readFileSync(file, "utf8")) as { id: string; area?: BlogArea }[]) {
    if (t.area && AREAS.includes(t.area)) areas.set(t.id, t.area);
  }
  return areas;
};

const toDate = (value: unknown) => (value instanceof Date ? value.toISOString().slice(0, 10) : String(value ?? ""));

/** Un artículo con el nombre de su archivo, que comparten el original y sus traducciones. */
type SourcePost = BlogPost & { file: string };

const markdownFiles = (dir: string) =>
  existsSync(dir) ? readdirSync(dir).filter((file) => file.endsWith(".md") && file.toLowerCase() !== "readme.md") : [];

/** Lee los artículos de una carpeta. En las traducciones, `originals` aporta los datos que no dependen del idioma. */
const readPosts = (dir: string, topicAreas: Map<string, BlogArea>, originals?: Map<string, SourcePost>): SourcePost[] => {
  const posts = markdownFiles(dir).map((name): SourcePost => {
    const file = basename(dir) === "blog" ? name : `${basename(dir)}/${name}`;
    const raw = readFileSync(join(dir, name), "utf8").replace(/\r\n/g, "\n");
    const match = /^---\n([\s\S]*?)\n---\n?([\s\S]*)$/.exec(raw);
    if (!match) throw new Error(`[blog] ${file}: falta el bloque de frontmatter (--- ... ---)`);
    const own = (parseYaml(match[1]) ?? {}) as Record<string, unknown>;
    const original = originals?.get(name);
    if (originals && !original) throw new Error(`[blog] ${file}: no existe el artículo original content/blog/${name}`);
    const data: Record<string, unknown> = original
      ? { ...own, date: original.date, updated: original.updated, author: original.author, area: original.area, image: original.image, sources: own.sources ?? original.sources }
      : own;
    const body = match[2];
    if (FORBIDDEN.test(body)) throw new Error(`[blog] ${file}: el artículo contiene HTML no permitido`);

    const slug = required(data, "slug", file);
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) throw new Error(`[blog] ${file}: slug inválido "${slug}"`);
    const date = toDate(data.date);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error(`[blog] ${file}: fecha inválida "${date}"`);

    const words = body.split(/\s+/).filter(Boolean).length;
    return {
      file: name,
      slug,
      translations: {},
      title: required(data, "title", file),
      description: required(data, "description", file),
      date,
      updated: data.updated ? toDate(data.updated) : undefined,
      author: typeof data.author === "string" ? data.author : "DataSys Latam Group",
      area: areaOf(data, topicAreas),
      keywords: Array.isArray(data.keywords) ? data.keywords.map(String) : [],
      image: required(data, "image", file),
      imageAlt: required(data, "imageAlt", file),
      readingMinutes: Math.max(1, Math.round(words / WORDS_PER_MINUTE)),
      html: markdown.parse(body, { async: false }) as string,
      faq: Array.isArray(data.faq) ? (data.faq as BlogPost["faq"]).filter((f) => f?.q && f?.a) : [],
      sources: Array.isArray(data.sources) ? (data.sources as BlogPost["sources"]).filter((s) => s?.url && s?.title) : [],
    };
  });

  const slugs = new Set<string>();
  for (const post of posts) {
    if (slugs.has(post.slug)) throw new Error(`[blog] slug repetido: ${post.slug}`);
    slugs.add(post.slug);
  }
  return posts.sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));
};

/** Artículos por idioma: los originales (español) y sus traducciones, cada uno con los slugs de todas sus versiones. */
export const loadPosts = (dir: string, topicsFile = resolve("scripts/blog-agent/topics.json")): Record<Lang, BlogPost[]> => {
  const topicAreas = readTopicAreas(topicsFile);
  const originals = readPosts(dir, topicAreas);
  const byFile = new Map(originals.map((post) => [post.file, post]));
  const all = LANGS.map((lang) => [lang, lang === DEFAULT_LANG ? originals : readPosts(join(dir, lang), topicAreas, byFile)] as const);
  for (const [lang, posts] of all) for (const post of posts) byFile.get(post.file)!.translations[lang] = post.slug;
  return Object.fromEntries(
    all.map(([lang, posts]) => [lang, posts.map(({ file, ...post }) => ({ ...post, translations: byFile.get(file)!.translations }))]),
  ) as Record<Lang, BlogPost[]>;
};

export const blogPlugin = (): Plugin => {
  // BLOG_CONTENT_DIR permite probar el build con artículos de prueba sin tocar content/blog.
  const dir = resolve(process.env.BLOG_CONTENT_DIR ?? "content/blog");
  let posts = {} as Record<Lang, BlogPost[]>;

  return {
    name: "datasys-blog",
    buildStart() {
      posts = loadPosts(dir);
      for (const lang of LANGS) {
        const folder = lang === DEFAULT_LANG ? dir : join(dir, lang);
        for (const file of markdownFiles(folder)) this.addWatchFile(join(folder, file));
      }
      const pending = posts[DEFAULT_LANG].flatMap((post) => LANGS.filter((lang) => !post.translations[lang]).map((lang) => `${post.slug} (${lang})`));
      if (pending.length) this.info(`[blog] artículos sin traducir, se publican solo en español: ${pending.join(", ")}`);
    },
    resolveId(id) {
      if ([INDEX_ID, TRANSLATIONS_ID].includes(id) || id.startsWith(LIST_PREFIX) || id.startsWith(POST_PREFIX)) return RESOLVED_PREFIX + id;
      return null;
    },
    load(id) {
      if (!id.startsWith(RESOLVED_PREFIX)) return null;
      const virtualId = id.slice(RESOLVED_PREFIX.length);

      if (virtualId === INDEX_ID) {
        const load = (target: string) => `() => import(${JSON.stringify(target)}).then((m) => m.default)`;
        const lists = LANGS.map((lang) => `  ${lang}: ${load(LIST_PREFIX + lang)},`).join("\n");
        const loaders = LANGS.flatMap((lang) => posts[lang].map((p) => `  ${JSON.stringify(`${lang}/${p.slug}`)}: ${load(`${POST_PREFIX}${lang}/${p.slug}`)},`)).join("\n");
        return [
          `export const buildDate = ${JSON.stringify(new Date().toISOString().slice(0, 10))};`,
          `const lists = {\n${lists}\n};`,
          `const loaders = {\n${loaders}\n};`,
          `export const loadPosts = (lang) => lists[lang]();`,
          `export const loadPost = (lang, slug) => loaders[lang + "/" + slug]?.() ?? Promise.resolve(null);`,
          `export const loadTranslations = ${load(TRANSLATIONS_ID)};`,
        ].join("\n");
      }

      if (virtualId === TRANSLATIONS_ID) {
        return `export default ${JSON.stringify(Object.fromEntries(posts[DEFAULT_LANG].map((p) => [p.slug, p.translations])))};`;
      }

      if (virtualId.startsWith(LIST_PREFIX)) {
        const lang = virtualId.slice(LIST_PREFIX.length) as Lang;
        return `export default ${JSON.stringify(posts[lang].map(({ html: _html, faq: _faq, sources: _sources, ...meta }) => meta))};`;
      }

      if (virtualId.startsWith(POST_PREFIX)) {
        const [lang, slug] = virtualId.slice(POST_PREFIX.length).split("/") as [Lang, string];
        const post = posts[lang]?.find((p) => p.slug === slug);
        return post ? `export default ${JSON.stringify(post)};` : null;
      }
      return null;
    },
  };
};
