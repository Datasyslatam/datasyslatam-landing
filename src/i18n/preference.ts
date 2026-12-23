import { LANG_STORAGE_KEY, type Lang } from "./config";

/*
 * Cambio de idioma. La dirección de la página define el idioma; al elegir otro en el selector se guarda la preferencia
 * (localStorage) y se abre la página equivalente en la misma sección. En las visitas siguientes, public/idioma.js lleva
 * de las páginas en español a las del idioma guardado.
 */
const SCROLL_KEY = "datasys-idioma-posicion";
/** Filtros del blog que dependen del idioma: no tienen sentido en la otra versión. */
const LANGUAGE_PARAMS = ["q", "etiqueta"];

const sections = () => [...document.querySelectorAll<HTMLElement>("#contenido > *")].filter((el) => el.tagName !== "SCRIPT");
const navOffset = () => parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;

/** Sección a la vista y cuánto de ella se ha recorrido. Las páginas tienen las mismas secciones en todos los idiomas. */
const savePosition = (path: string): boolean => {
  const line = navOffset() + 1;
  const list = sections();
  const index = list.findIndex((el) => el.getBoundingClientRect().bottom > line);
  if (index < 0 || window.scrollY < 1) return false;
  const rect = list[index].getBoundingClientRect();
  sessionStorage.setItem(SCROLL_KEY, JSON.stringify({ path, index, progress: (line - rect.top) / rect.height }));
  return true;
};

/** Al llegar desde el selector de idioma, vuelve al mismo punto de la página. */
export const restorePosition = () => {
  try {
    const raw = sessionStorage.getItem(SCROLL_KEY);
    if (!raw) return;
    sessionStorage.removeItem(SCROLL_KEY);
    const { path, index, progress } = JSON.parse(raw) as { path: string; index: number; progress: number };
    const el = sections()[index];
    if (path !== window.location.pathname || !el) return;
    const rect = el.getBoundingClientRect();
    const top = window.scrollY + rect.top + rect.height * progress - navOffset();
    window.scrollTo({ top, behavior: "instant" });
  } catch {
    /* sin almacenamiento: la página se abre desde arriba */
  }
};

export const switchLanguage = (lang: Lang, path: string) => {
  let positioned = false;
  try {
    localStorage.setItem(LANG_STORAGE_KEY, lang);
    positioned = savePosition(path);
  } catch {
    /* Navegación privada o almacenamiento bloqueado: el idioma se mantiene porque va en la dirección. */
  }
  const params = new URLSearchParams(window.location.search);
  LANGUAGE_PARAMS.forEach((key) => params.delete(key));
  const query = params.toString();
  // Con la posición guardada sobra el ancla: el visitante pudo haber seguido bajando desde ella.
  const hash = positioned ? "" : window.location.hash;
  // replace: cambiar de idioma no agrega un paso al botón «atrás», que si no volvería a la versión anterior.
  window.location.replace(path + (query ? `?${query}` : "") + hash);
};
