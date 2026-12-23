import photoEs from "@/assets/hero-procesos-datasys.webp";
import photoEsMobile from "@/assets/hero-procesos-datasys-movil.webp";
import photoEn from "@/assets/hero-procesos-datasys-en.webp";
import photoEnMobile from "@/assets/hero-procesos-datasys-movil-en.webp";
import type { Lang } from "@/i18n/config";

/** Foto de la diapositiva 1. Lleva rótulos dentro de la imagen, así que hay una por idioma. */
const HERO_PHOTOS: Record<Lang, { full: string; mobile: string }> = {
  es: { full: photoEs, mobile: photoEsMobile },
  en: { full: photoEn, mobile: photoEnMobile },
};

export const heroPhoto = (lang: Lang) => HERO_PHOTOS[lang];
