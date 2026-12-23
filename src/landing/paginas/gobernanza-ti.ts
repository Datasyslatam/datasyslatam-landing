// Estructura de la página /servicios/gobernanza-ti: secciones, íconos, imágenes y enlaces, comunes a todos los idiomas.
// Los textos están en src/locales/<idioma>/paginas/gobernanza-ti.json, en el mismo orden (ver src/landing/pages.ts).
import redesMovil from "@/assets/hero-evolucion-digital-movil.webp";
import redes from "@/assets/hero-evolucion-digital.webp";
import type { LandingStructure } from "../types";

const page: LandingStructure = {
  heroImage: redes,
  heroImageMobile: redesMovil,
  leadSubject: "Nuevo lead: Gobernanza de TI (sitio web)",
  schema: { type: "Service" },
  sections: [
    { kind: "cards", id: "senales" },
    { kind: "cards", id: "que-hacemos" },
    { kind: "text", id: "nuestro-enfoque", link: { href: "/producto/governex" } },
    { kind: "chips", id: "marcos" },
    { kind: "steps", id: "metodologia" },
  ],
  testimonials: [],
  related: [
    { href: "/servicios/consultoria-iso-9001" },
    { href: "/producto/governex" },
    { href: "/blog/ciberseguridad-basica-pymes-bajo-costo" },
  ],
};

export default page;
