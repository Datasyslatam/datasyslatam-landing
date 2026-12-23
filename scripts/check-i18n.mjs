// Comprueba en el build que los textos de todos los idiomas estén completos: mismos archivos, mismas claves, listas del
// mismo tamaño y mismos marcadores ({nombre}, __resaltado__) que el idioma de referencia. Ver docs/idiomas.md.
import { readdir, readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const REFERENCE = "es";
// Archivos que un idioma tiene y el de referencia no: en español esos textos están en index.html.
const ONLY_TRANSLATIONS = ["organizacion.json"];
const MIN_SUSPICIOUS = 25;

const root = fileURLToPath(new URL("../src/locales/", import.meta.url));
const langs = (await readdir(root, { withFileTypes: true })).filter((d) => d.isDirectory()).map((d) => d.name);
const filesOf = async (lang) =>
  (await readdir(`${root}${lang}`, { recursive: true })).map((f) => f.replaceAll("\\", "/")).filter((f) => f.endsWith(".json") && !ONLY_TRANSLATIONS.includes(f));

const errors = [];
const warnings = [];
const kind = (v) => (Array.isArray(v) ? "lista" : v === null ? "nulo" : typeof v);
const marks = (text) => [...(text.match(/\{\w+\}/g) ?? []).sort(), `__×${(text.match(/__.+?__/g) ?? []).length}`].join(" ");

const compare = (ref, own, at) => {
  if (kind(ref) !== kind(own)) return errors.push(`${at}: se esperaba ${kind(ref)} y hay ${own === undefined ? "nada" : kind(own)}`);
  if (Array.isArray(ref)) {
    if (ref.length !== own.length) return errors.push(`${at}: se esperaban ${ref.length} elementos y hay ${own.length}`);
    return ref.forEach((item, i) => compare(item, own[i], `${at}[${i}]`));
  }
  if (kind(ref) === "object") {
    for (const key of Object.keys(own)) if (!(key in ref)) errors.push(`${at}.${key}: sobra, no existe en ${REFERENCE}`);
    for (const key of Object.keys(ref)) compare(ref[key], own[key], `${at}.${key}`);
    return;
  }
  if (kind(ref) !== "string") return;
  if (ref && !own.trim()) errors.push(`${at}: está vacío`);
  if (marks(ref) !== marks(own)) errors.push(`${at}: los marcadores no coinciden (${marks(ref)} / ${marks(own)})`);
  if (ref === own && ref.length >= MIN_SUSPICIOUS) warnings.push(`${at}: igual que en ${REFERENCE}: «${ref.slice(0, 70)}»`);
};

const reference = await filesOf(REFERENCE);
for (const lang of langs.filter((l) => l !== REFERENCE)) {
  const own = await filesOf(lang);
  for (const file of own.filter((f) => !reference.includes(f))) errors.push(`${lang}/${file}: sobra, no existe en ${REFERENCE}`);
  for (const file of reference) {
    if (!own.includes(file)) {
      errors.push(`${lang}/${file}: falta el archivo`);
      continue;
    }
    const [a, b] = await Promise.all([REFERENCE, lang].map(async (l) => JSON.parse(await readFile(`${root}${l}/${file}`, "utf8"))));
    compare(a, b, `${lang}/${file}`);
  }
}

for (const warning of warnings) console.warn(`[idiomas] revisar ${warning}`);
if (errors.length) {
  console.error(`[idiomas] Hay ${errors.length} diferencias entre los textos de los idiomas:\n${errors.map((e) => `  - ${e}`).join("\n")}`);
  process.exit(1);
}
console.log(`Textos completos en ${langs.length} idiomas (${reference.length} archivos cada uno)`);
