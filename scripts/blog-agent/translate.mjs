// Versión en inglés del artículo mensual: content/blog/en/<mismo nombre de archivo>.md (ver docs/idiomas.md).
// Traduce el artículo en español ya verificado y comprueba, sin IA, que la traducción conserve las mismas cifras, normas,
// enlaces y secciones. Aquí no se investiga nada nuevo: todo dato del inglés debe estar en el español.
import { readFile } from "node:fs/promises";
import { z } from "zod";
import { localizeHref } from "../../src/i18n/paths.ts";

const seoTexts = async (lang) => JSON.parse(await readFile(new URL(`../../src/locales/${lang}/seo.json`, import.meta.url), "utf8"));
const findKey = (node, key) => {
  if (!node || typeof node !== "object") return undefined;
  if (typeof node[key] === "string") return node[key];
  for (const value of Object.values(node)) {
    const found = findKey(value, key);
    if (found) return found;
  }
  return undefined;
};
// El sitio busca este título exacto para extraer los puntos clave del artículo.
const SUMMARY_HEADING = findKey(await seoTexts("en"), "summaryHeading");
if (!SUMMARY_HEADING) throw new Error("Falta summaryHeading en src/locales/en/seo.json.");

export const TranslationSchema = z.object({
  title: z.string().describe("Title in English, 65 characters at most"),
  slug: z.string().describe("Short URL in English, lowercase with hyphens, 3 to 7 words"),
  description: z.string().describe("Meta description in English, 140 to 160 characters"),
  keywords: z.array(z.string()).describe("Keywords in English, as people would search for them; same number as the original"),
  body_markdown: z.string().describe("Full body in English Markdown, with the same sections, lists and links as the original"),
  faq: z.array(z.object({ q: z.string(), a: z.string() })).describe("The same frequently asked questions, in the same order"),
  image_alt: z.string().describe("Alt text of the cover image in English, one sentence"),
});

export const TRANSLATOR_SYSTEM = `You translate the blog of DataSys Latam Group, a consulting and software company in Barranquilla, Colombia,
from Spanish into American English. Your readers are owners and managers of small and medium-sized businesses.

Write natural, professional and friendly English, addressing the reader as "you". Translate the meaning, not word by word.

Rules:
- Translate everything and add nothing: no new facts, figures, examples, services or promises. Do not summarize or omit.
- Keep every figure, year, standard and law exactly as in the original, written the English way: "94,3 %" becomes "94.3%",
  "36.000" becomes "36,000", "36.000 millones" becomes "36 billion". Do not convert currencies or units, and do not spell
  figures out.
- Keep every link: same URL, same number of links, with the link text translated. Copy URLs exactly, internal ones included.
- Keep the same ## and ### headings, lists and bold text. The final section must be titled exactly "## ${SUMMARY_HEADING}".
- "Pyme" is "small and medium-sized businesses" or "small businesses", never "SME" on first mention.
- Keep the official names of Colombian institutions and add a brief explanation the first time if a foreign reader would
  need it (for example, "DIAN, the tax authority"). Laws and decrees: "Law 1581 of 2012", "Decree 1072 of 2015".
- Never say or imply that the company provides its services or support in English.
- No HTML and no images in the body.`;

export const translationPrompt = (article) => `Translate this article into English and return it in the requested JSON format.

Article in Spanish (JSON):
${JSON.stringify(article)}`;

export const correctionPrompt = (article, translation, issues) => `This translation of a Spanish article was checked against the original and has these problems:
${issues.map((i) => `- ${i}`).join("\n")}

Correct them, keep everything else as it is and return the complete translation in the requested JSON format.

Original article in Spanish (JSON):
${JSON.stringify(article)}

Current translation (JSON):
${JSON.stringify(translation)}`;

// ---------------------------------------------------------------------------
// Comprobación sin IA
// ---------------------------------------------------------------------------

const LINK = /\[([^\]]+)\]\(((?:[^()\s]|\([^()\s]*\))+)\)/g;
const linksOf = (body) => [...body.matchAll(LINK)].map((m) => m[2]);

/** Los enlaces internos del cuerpo, llevados a su página en inglés ("/#contacto" → "/en#contacto"). */
export const englishLinks = (body, posts) => body.replace(LINK, (_, text, href) => `[${text}](${localizeHref(href, "en", posts)})`);

/** Convierte en texto los enlaces que no están en el original: el inglés no puede citar una fuente que nadie verificó. */
export const dropUnknownLinks = (body, original) => {
  const known = new Set(linksOf(original));
  return body.replace(LINK, (full, text, href) => (known.has(href) ? full : text));
};

const NUMBER = /\d[\d.,]*\d|\d/g;
const FORMATS = {
  es: {
    thousands: /^\d{1,3}(\.\d{3})+(,\d+)?$/,
    plain: (n) => n.replace(/\./g, "").replace(",", "."),
    scales: [[/^\s?mil millones(?!\p{L})/iu, 1e9], [/^\s?(millones|millón)(?!\p{L})/iu, 1e6], [/^\s?(billones|billón)(?!\p{L})/iu, 1e12], [/^\s?mil(?!\p{L})/iu, 1e3]],
    percent: /^\s?(%|por ciento)/i,
    range: /^\s?(?:y|e|a|al|o|u|-|–)\s?\$?\s?\d[\d.,]*/i,
  },
  en: {
    thousands: /^\d{1,3}(,\d{3})+(\.\d+)?$/,
    plain: (n) => n.replace(/,/g, ""),
    scales: [[/^[\s-]?billion\b/i, 1e9], [/^[\s-]?million\b/i, 1e6], [/^[\s-]?trillion\b/i, 1e12], [/^[\s-]?thousand\b/i, 1e3]],
    percent: /^\s?(%|percent|per cent)/i,
    range: /^\s?(?:and|to|or|-|–)\s?\$?\s?\d[\d.,]*/i,
  },
};

/**
 * Cifras de un texto en una forma común a los dos idiomas ("94,3 %" y "94.3%" → "94.3%"). Solo las que importan: con
 * porcentaje, escala o decimales, o de tres dígitos en adelante (años, normas, leyes). Los números pequeños ("4 pasos") a
 * veces se escriben con palabras en un idioma y no en el otro.
 */
export const figuresOf = (text, lang) => {
  const format = FORMATS[lang];
  const plainText = text.replace(LINK, "$1").replace(/https?:\/\/\S+/g, "").replace(/[*_`]/g, "");
  const found = new Set();
  for (const match of plainText.matchAll(NUMBER)) {
    let after = plainText.slice(match.index + match[0].length, match.index + match[0].length + 40);
    // En un rango, la unidad puede ir solo al final: "470 and 520 million" equivale a "470 millones y 520 millones".
    const isYear = /^(19|20)\d{2}$/.test(match[0]);
    if (!isYear) after = after.replace(format.range, "");
    const value = format.thousands.test(match[0]) ? format.plain(match[0]) : match[0].replace(",", ".");
    const scale = format.scales.find(([pattern]) => pattern.test(after))?.[1] ?? 1;
    const percent = format.percent.test(after);
    if (percent && value === "100") continue; // "al 100 %" suele ser una expresión, no un dato.
    if (!percent && scale === 1 && !value.includes(".") && value.length < 3) continue;
    const number = Number(value);
    // Un numeral de norma ("7.1.2") no es un número: se compara tal cual.
    found.add(`${Number.isNaN(number) ? value : Number((number * scale).toPrecision(12))}${percent ? "%" : ""}`);
  }
  return found;
};

const allText = (a) => [a.title, a.description, a.body_markdown, ...a.faq.flatMap((f) => [f.q, f.a])].join("\n");
const headings = (body) => body.match(/^#{2,}\s+.+$/gm) ?? [];
const items = (body) => (body.match(/^\s*(?:[-*]|\d+\.)\s+/gm) ?? []).length;
const missing = (from, to) => [...from].filter((x) => !to.has(x));
const words = (text) => text.split(/\s+/).filter(Boolean).length;
// Palabras corrientes en español que no aparecen en nombres propios de entidades.
const SPANISH = /(?<!\p{L})(que|para|una|como|pero|sus|cuando|porque|también|está|son|más)(?!\p{L})/giu;

/** Diferencias entre el artículo y su traducción (con los enlaces ya en inglés). Lista vacía si coinciden. */
export const translationIssues = (article, translation, posts) => {
  const issues = [];
  const original = englishLinks(article.body_markdown, posts);
  const body = translation.body_markdown;

  const [es, en] = [figuresOf(allText(article), "es"), figuresOf(allText(translation), "en")];
  const lost = missing(es, en);
  const added = missing(en, es);
  if (lost.length) issues.push(`Cifras, años o normas del español que no están en el inglés: ${lost.join(", ")}`);
  if (added.length) issues.push(`Cifras, años o normas del inglés que no están en el español: ${added.join(", ")}`);

  const [linksEs, linksEn] = [new Set(linksOf(original)), new Set(linksOf(body))];
  const lostLinks = missing(linksEs, linksEn);
  const addedLinks = missing(linksEn, linksEs);
  if (lostLinks.length) issues.push(`Enlaces que faltan en el inglés: ${lostLinks.join(", ")}`);
  if (addedLinks.length) issues.push(`Enlaces del inglés que no están en el español: ${addedLinks.join(", ")}`);

  const [headEs, headEn] = [headings(original), headings(body)];
  if (headEs.length !== headEn.length) issues.push(`El español tiene ${headEs.length} subtítulos y el inglés ${headEn.length}`);
  if (/^## En resumen\s*$/m.test(original) && !headEn.some((h) => h.trim() === `## ${SUMMARY_HEADING}`)) {
    issues.push(`Falta la sección final con el título exacto "## ${SUMMARY_HEADING}"`);
  }
  if (items(original) !== items(body)) issues.push(`El español tiene ${items(original)} elementos de lista y el inglés ${items(body)}`);
  if (article.faq.length !== translation.faq.length) issues.push(`El español tiene ${article.faq.length} preguntas frecuentes y el inglés ${translation.faq.length}`);

  const ratio = words(body) / words(original);
  if (ratio < 0.75 || ratio > 1.3) issues.push(`El inglés tiene el ${Math.round(ratio * 100)} % de las palabras del español: puede faltar o sobrar texto`);
  const leftovers = allText(translation).replace(LINK, "").match(SPANISH) ?? [];
  if (leftovers.length > 3) issues.push(`Quedó texto en español en la versión en inglés (${leftovers.length} palabras)`);
  return issues;
};

/**
 * Traduce el artículo y, si la comprobación encuentra diferencias, pide una corrección. `ask(input, step)` llama a Gemini y
 * devuelve la traducción. Lo que siga sin coincidir se devuelve en `issues` para que el PR pida revisarlo a mano.
 */
export const translateArticle = async (article, ask, posts) => {
  const localized = (t) => ({ ...t, body_markdown: englishLinks(t.body_markdown, posts) });
  let translation = localized(await ask(translationPrompt(article), "Traducción al inglés"));
  let issues = translationIssues(article, translation, posts);
  const corrected = issues.length;
  if (corrected) {
    console.log(`Traducción: ${corrected} diferencias con el español; se corrige`);
    try {
      const second = localized(await ask(correctionPrompt(article, translation, issues), "Corrección de la traducción"));
      const secondIssues = translationIssues(article, second, posts);
      // La corrección solo reemplaza a la primera versión si no la empeora.
      if (secondIssues.length <= issues.length) [translation, issues] = [second, secondIssues];
    } catch (err) {
      console.log(`${err instanceof Error ? err.message : err} Se conserva la primera traducción.`);
    }
  }
  const body = dropUnknownLinks(translation.body_markdown, englishLinks(article.body_markdown, posts));
  return { translation: { ...translation, body_markdown: body }, issues, corrected };
};
