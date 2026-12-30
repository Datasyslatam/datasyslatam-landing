// Estructura de la página /producto/edunexo: secciones, íconos, imágenes y enlaces, comunes a todos los idiomas.
// Los textos están en src/locales/<idioma>/paginas/edunexo.json, en el mismo orden (ver src/landing/pages.ts).
// Contenido basado en el brochure de EduNexo (2026). Las capturas son reales y usan datos ficticios.
import edunexoAcademico from "@/assets/edunexo/edunexo-academico.webp";
import edunexoAppFamilias from "@/assets/edunexo/edunexo-app-familias.webp";
import edunexoConvivencia from "@/assets/edunexo/edunexo-convivencia.webp";
import edunexoEquiposSinFondo from "@/assets/edunexo/edunexo-equipos-sin-fondo.webp";
import edunexoIndicadores from "@/assets/edunexo/edunexo-indicadores.webp";
import edunexoInicio from "@/assets/edunexo/edunexo-inicio.webp";
import type { LandingStructure } from "../types";

const page: LandingStructure = {
  heroImage: edunexoInicio,
  heroMockup: edunexoEquiposSinFondo,
  shareImage: { src: "/og-edunexo.jpg", width: 1200, height: 630 },
  leadSubject: "Nuevo lead: EduNexo, demostración (sitio web)",
  leadFields: [{ name: "institucion" }],
  schema: { type: "SoftwareApplication", category: "EducationalApplication" },
  sections: [
    { kind: "text", id: "que-es" },
    { kind: "cards", id: "instituciones", columns: 2, items: [{ icon: "education" }, { icon: "platform" }] },
    {
      kind: "compare",
      id: "desafios",
      items: [
        { icon: "checklist" },
        { icon: "documents" },
        { icon: "ai" },
        { icon: "finance" },
        { icon: "education" },
        { icon: "search" },
        { icon: "database" },
        { icon: "dashboard" },
      ],
    },
    {
      kind: "cards",
      id: "modulos",
      columns: 5,
      items: [
        { icon: "form" },
        { icon: "lock" },
        { icon: "education" },
        { icon: "ai" },
        { icon: "finance" },
        { icon: "process" },
        { icon: "support" },
        { icon: "documents" },
        { icon: "idea" },
        { icon: "dashboard" },
      ],
    },
    { kind: "steps", id: "un-dia", layout: "line" },
    { kind: "showcase", id: "convivencia", image: edunexoConvivencia, width: 1500, height: 945 },
    { kind: "steps", id: "convivencia-paso-a-paso", layout: "line" },
    { kind: "showcase", id: "familias", image: edunexoAppFamilias, width: 1500, height: 945, reverse: true },
    { kind: "showcase", id: "academico", image: edunexoAcademico, width: 1500, height: 945 },
    {
      kind: "services",
      id: "servicios-escolares",
      wide: true,
      items: [{ icon: "finance" }, { icon: "process" }, { icon: "support" }, { icon: "documents" }],
    },
    { kind: "showcase", id: "indicadores", image: edunexoIndicadores, width: 1500, height: 945, reverse: true },
    { kind: "cards", id: "perfiles" },
    { kind: "cards", id: "seguridad", columns: 4 },
    { kind: "steps", id: "puesta-en-marcha", layout: "line" },
    {
      kind: "cards",
      id: "respaldo",
      columns: 4,
      items: [{ icon: "process" }, { icon: "education", href: "/servicios/consultoria-iso-9001#iso-21001" }, { icon: "customers" }, { icon: "layers" }],
    },
  ],
  testimonials: [],
  related: [
    { href: "/producto/novix-erp" },
    { href: "/servicios/consultoria-iso-9001#iso-21001" },
    { href: "/servicios/transformacion-digital" },
  ],
};

export default page;
