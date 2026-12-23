import { LANDING_IDS, LANDING_ROUTES, localizeHref } from "@/i18n/paths";
import type { I18n } from "@/i18n/context";

// Enlaces absolutos ("/#...") para que funcionen también desde las páginas del blog;
// en el inicio el navegador solo se desplaza hasta la sección.
// Van en el mismo orden en que aparecen las secciones en el inicio, para que el indicador de sección activa
// avance de izquierda a derecha al bajar.
const NAV = [
  { key: "home", href: "/#inicio" },
  { key: "consulting", href: "/#consultoria" },
  { key: "solutions", href: "/#soluciones" },
  { key: "services", href: "/#servicios" },
  { key: "about", href: "/#nosotros" },
  { key: "products", href: "/#productos" },
  { key: "blog", href: "/blog" },
  { key: "contact", href: "/#contacto" },
] as const;

export type NavKey = (typeof NAV)[number]["key"];

/** Secciones del inicio que están en el menú: { ancla: enlace del menú }. */
export const NAV_SECTIONS: Record<string, NavKey> = Object.fromEntries(
  NAV.filter((link) => link.href.startsWith("/#")).map((link) => [link.href.slice(2), link.key]),
);

/** Enlaces del menú en el idioma de la página. */
export const navLinks = ({ lang, t }: I18n) => NAV.map(({ key, href }) => ({ key, label: t.nav[key], href: localizeHref(href, lang) }));

/** Páginas de servicios y producto (palabras clave comerciales): se enlazan desde el pie de todas las páginas. */
export const serviceLinks = ({ lang, t }: I18n) => LANDING_IDS.map((id) => ({ label: t.footer.links[id], href: LANDING_ROUTES[id][lang] }));
