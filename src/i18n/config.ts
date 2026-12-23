// Idiomas del sitio. Para agregar uno: una entrada aquí, su columna en paths.ts y su carpeta en src/locales/
// (procedimiento completo en docs/idiomas.md).

export const LANGUAGES = {
  es: { label: "ES", name: "Español", locale: "es-CO", ogLocale: "es_CO", prefix: "" },
  en: { label: "EN", name: "English", locale: "en-US", ogLocale: "en_US", prefix: "/en" },
} as const;

export type Lang = keyof typeof LANGUAGES;

export const LANGS = Object.keys(LANGUAGES) as Lang[];

/** Idioma de los visitantes nuevos: sus páginas viven en la raíz del sitio y son la versión x-default para buscadores. */
export const DEFAULT_LANG: Lang = "es";

/** Preferencia elegida en el selector (localStorage). public/idioma.js la lee antes de mostrar la página. */
export const LANG_STORAGE_KEY = "datasys-idioma";
