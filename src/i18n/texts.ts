// Textos del sitio por idioma (src/locales/<idioma>/). Cada archivo se descarga aparte: el visitante solo recibe los
// textos de su idioma y, el asistente y el autodiagnóstico, los suyos al abrirlos.
import type { Lang } from "./config";

export type SiteTexts = typeof import("../locales/es/sitio.json");
export type AssistantTexts = typeof import("../locales/es/asistente.json");
export type DiagnosisTexts = typeof import("../locales/es/autodiagnostico.json");

const SITE = import.meta.glob<SiteTexts>("../locales/*/sitio.json", { import: "default" });
const ASSISTANT = import.meta.glob<AssistantTexts>("../locales/*/asistente.json", { import: "default" });
const DIAGNOSIS = import.meta.glob<DiagnosisTexts>("../locales/*/autodiagnostico.json", { import: "default" });

export const loadSiteTexts = (lang: Lang) => SITE[`../locales/${lang}/sitio.json`]();
export const loadAssistantTexts = (lang: Lang) => ASSISTANT[`../locales/${lang}/asistente.json`]();
export const loadDiagnosisTexts = (lang: Lang) => DIAGNOSIS[`../locales/${lang}/autodiagnostico.json`]();

/** Completa los marcadores {nombre} de un texto. */
export const fill = (text: string, values: Record<string, string | number>) =>
  text.replace(/\{(\w+)\}/g, (match, key: string) => (key in values ? String(values[key]) : match));
