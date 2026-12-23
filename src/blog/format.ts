import { LANGUAGES, type Lang } from "@/i18n/config";

// Zona horaria fija: el prerender (servidor) y el navegador deben producir el mismo texto
// para que la hidratación no detecte diferencias.
export const formatDate = (isoDate: string, lang: Lang) =>
  new Intl.DateTimeFormat(LANGUAGES[lang].locale, { dateStyle: "long", timeZone: "UTC" }).format(new Date(`${isoDate}T12:00:00Z`));
