import armandoImg from "@/assets/authors/armando-lopez.webp";
import fabianImg from "@/assets/authors/fabian-florian.webp";
import agustinImg from "@/assets/authors/agustin-robledo.webp";
import type { SiteTexts } from "@/i18n/texts";
import type { BlogArea } from "./types";

/** Categorías del blog: coinciden con el campo "area" de scripts/blog-agent/topics.json. Sus nombres están en blog.areas (sitio.json). */
export const AREA_KEYS: BlogArea[] = ["gestion", "tecnologia", "analitica"];

export interface Author {
  name: string;
  /** Nombre corto para tarjetas. */
  short: string;
  /** Clave de su cargo en blog.roles (sitio.json); los autores sin ficha no tienen. */
  role?: keyof SiteTexts["blog"]["roles"];
  photo: string;
}

// Cada área tiene un responsable (ver AUTHORS en scripts/blog-agent/generate.mjs).
const AUTHORS: Author[] = [
  { name: "Armando José López González", short: "Armando López", role: "armando", photo: armandoImg },
  { name: "Fabián Florián", short: "Fabián Florián", role: "fabian", photo: fabianImg },
  { name: "Agustín Robledo", short: "Agustín Robledo", role: "agustin", photo: agustinImg },
];

export const findAuthor = (name: string): Author =>
  AUTHORS.find((a) => a.name === name) ?? { name, short: name, photo: "" };
