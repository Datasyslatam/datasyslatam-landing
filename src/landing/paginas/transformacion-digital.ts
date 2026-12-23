// Estructura de la página /servicios/transformacion-digital: secciones, íconos, imágenes y enlaces, comunes a todos los idiomas.
// Los textos están en src/locales/<idioma>/paginas/transformacion-digital.json, en el mismo orden (ver src/landing/pages.ts).
import transformacionMovil from "@/assets/banners/transformacion-corporativo-movil.webp";
import transformacion from "@/assets/banners/transformacion-corporativo.webp";
import type { LandingStructure } from "../types";

const page: LandingStructure = {
  heroImage: transformacion,
  heroImageMobile: transformacionMovil,
  leadSubject: "Nuevo lead: Transformación digital (sitio web)",
  schema: { type: "Service" },
  sections: [
    { kind: "text", id: "que-es" },
    { kind: "steps", id: "hoja-de-ruta" },
    { kind: "cards", id: "que-modernizamos" },
    { kind: "text", id: "primer-paso", link: { href: "/#autodiagnostico" } },
  ],
  testimonials: [],
  related: [{ href: "/servicios/digitalizacion-de-procesos" }, { href: "/producto/novix-erp" }, { href: "/servicios/gobernanza-ti" }],
};

export default page;
