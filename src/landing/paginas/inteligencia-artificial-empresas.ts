// Estructura de la página /servicios/inteligencia-artificial-empresas: secciones, íconos, imágenes y enlaces, comunes a todos los idiomas.
// Los textos están en src/locales/<idioma>/paginas/inteligencia-artificial-empresas.json, en el mismo orden (ver src/landing/pages.ts).
import inteligenciaMovil from "@/assets/banners/inteligencia-artificial-hero-movil.webp";
import asistenteNovaMovil from "@/assets/banners/asistente-nova-movil.webp";
import inteligencia from "@/assets/banners/inteligencia-artificial-hero.webp";
import type { LandingStructure } from "../types";

const page: LandingStructure = {
  shareImage: { src: "/og-inteligencia-artificial.jpg", width: 1200, height: 630 },
  heroImage: inteligencia,
  heroImageMobile: inteligenciaMovil,
  heroImagePosition: "60% center",
  secondaryCta: { href: "#soluciones-ia" },
  leadSubject: "Nuevo lead: Inteligencia artificial (sitio web)",
  leadAskPhone: true,
  schema: { type: "Service" },
  sections: [
    { kind: "problems", id: "que-puede-hacer", affirmative: true },
    { kind: "cta", id: "diagnostico" },
    {
      kind: "services",
      id: "soluciones-ia",
      wide: true,
      items: [
        { icon: "ai" },
        { icon: "automation" },
        { icon: "support" },
        { icon: "search" },
        { icon: "integration", href: "/servicios/desarrollo-software-medida" },
        { icon: "dashboard", href: "/servicios/analitica-de-datos" },
      ],
    },
    {
      kind: "services",
      id: "por-area",
      items: [
        { icon: "process" },
        { icon: "commercial" },
        { icon: "support" },
        { icon: "documents", href: "/producto/governex" },
        { icon: "operations" },
      ],
    },
    { kind: "steps", id: "como-implementamos", layout: "line" },
    {
      kind: "cards",
      id: "control-humano",
      items: [{ icon: "shield" }, { icon: "lock" }, { icon: "search" }, { icon: "customers" }, { icon: "eye" }, { icon: "checklist" }],
    },
    { kind: "benefits", id: "por-que-comenzar" },
    { kind: "levels", id: "a-la-medida" },
    { kind: "showcase", id: "lo-usamos", image: asistenteNovaMovil, width: 1200, height: 800, reverse: true },
    { kind: "chips", id: "tecnologias" },
    {
      kind: "cards",
      id: "por-que-datasys",
      items: [{ icon: "checklist" }, { icon: "ai" }, { icon: "integration" }, { icon: "idea" }, { icon: "growth" }, { icon: "support" }],
    },
    { kind: "cta", id: "siguiente-paso" },
  ],
  testimonials: [],
  related: [
    { href: "/#autodiagnostico" },
    { href: "/servicios/desarrollo-software-medida" },
    { href: "/servicios/digitalizacion-de-procesos" },
    { href: "/servicios/analitica-de-datos" },
    { href: "/producto/governex" },
  ],
};

export default page;
