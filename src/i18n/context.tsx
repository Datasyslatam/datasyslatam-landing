import { createContext, useContext, type ReactNode } from "react";
import type { Lang } from "./config";
import type { SiteTexts } from "./texts";

export interface I18n {
  lang: Lang;
  /** Textos comunes del sitio en el idioma de la página. */
  t: SiteTexts;
  /** La misma página en cada idioma, para el selector (un artículo sin traducir lleva al blog de ese idioma). */
  alternates: Record<Lang, string>;
}

export const I18nContext = createContext<I18n | null>(null);

export const I18nProvider = ({ value, children }: { value: I18n; children: ReactNode }) => (
  <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
);

export const useI18n = (): I18n => {
  const value = useContext(I18nContext);
  if (!value) throw new Error("useI18n() necesita estar dentro de <I18nProvider>");
  return value;
};
