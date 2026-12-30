import empresario from "@/assets/hero-empresario-procesos.webp";
import empresario1600 from "@/assets/hero-empresario-procesos-1600.webp";
import empresarioMovil from "@/assets/hero-empresario-procesos-movil.webp";
import equipo from "@/assets/hero-equipo-digital.webp";
import equipo1600 from "@/assets/hero-equipo-digital-1600.webp";
import equipoMovil from "@/assets/hero-equipo-digital-movil.webp";

export type HeroPhoto = { full: string; mobile: string; srcSet: string; width: number; height: number };

/**
 * Fotos de las diapositivas 1 y 2. No llevan textos, así que sirven para todos los idiomas. El navegador elige entre
 * 1600 y 2560 px según la pantalla, para que se vean nítidas también en monitores grandes y de alta densidad.
 */
export const pymePhoto: HeroPhoto = {
  full: empresario,
  mobile: empresarioMovil,
  srcSet: `${empresario1600} 1600w, ${empresario} 2560w`,
  width: 2560,
  height: 1088,
};

export const premiumPhoto: HeroPhoto = {
  full: equipo,
  mobile: equipoMovil,
  srcSet: `${equipo1600} 1600w, ${equipo} 2560w`,
  width: 2560,
  height: 1069,
};

export const HERO_PHOTO_SIZES = "(max-width: 1023px) 250vw, 110vw";
