// Estructura de la página /servicios/analitica-de-datos: secciones, íconos, imágenes y enlaces, comunes a todos los idiomas.
// Los textos están en src/locales/<idioma>/paginas/analitica-de-datos.json, en el mismo orden (ver src/landing/pages.ts).
import analiticaDatosHeroMovil from "@/assets/banners/analitica-datos-hero-movil.webp";
import analiticaDatosHero from "@/assets/banners/analitica-datos-hero.webp";
import analiticaDashboardEjecutivo from "@/assets/banners/analitica-dashboard-ejecutivo.webp";
import inteligencia from "@/assets/banners/inteligencia-artificial-hero.webp";
import tecnologia from "@/assets/banners/tecnologia-corporativo.webp";
import type { LandingStructure } from "../types";

const page: LandingStructure = {
  shareImage: { src: "/og-analitica-datos.jpg", width: 1200, height: 630 },
  heroImage: analiticaDatosHero,
  heroImageMobile: analiticaDatosHeroMovil,
  heroImagePosition: "35% center",
  secondaryCta: { href: "#soluciones" },
  leadSubject: "Nuevo lead: Analítica de datos (sitio web)",
  leadAskPhone: true,
  schema: { type: "Service" },
  sections: [
    { kind: "problems", id: "aprovecha-sus-datos" },
    { kind: "cta", id: "diagnostico" },
    {
      kind: "services",
      id: "que-analizamos",
      items: [
        { icon: "growth" },
        { icon: "finance" },
        { icon: "inventory" },
        { icon: "operations", href: "/servicios/digitalizacion-de-procesos" },
        { icon: "customers" },
      ],
    },
    { kind: "steps", id: "de-los-datos-a-las-decisiones", layout: "line" },
    { kind: "showcase", id: "dashboards", image: analiticaDashboardEjecutivo, width: 1200, height: 600 },
    {
      kind: "cards",
      id: "tipos-de-dashboard",
      items: [{ icon: "dashboard" }, { icon: "growth" }, { icon: "finance" }, { icon: "inventory" }, { icon: "operations" }],
    },
    { kind: "levels", id: "soluciones" },
    { kind: "chips", id: "tecnologia" },
    { kind: "benefits", id: "beneficios" },
    {
      kind: "cards",
      id: "por-que-datasys",
      items: [{ icon: "fit" }, { icon: "checklist" }, { icon: "idea" }, { icon: "layers" }, { icon: "support" }, { icon: "growth" }],
    },
    { kind: "cta", id: "siguiente-paso" },
  ],
  testimonials: [],
  related: [
    { href: "/#autodiagnostico" },
    { href: "/servicios/digitalizacion-de-procesos" },
    { href: "/servicios/inteligencia-artificial-empresas" },
    { href: "/servicios/desarrollo-software-medida" },
    { href: "/producto/novix-erp" },
    { href: "/servicios/consultoria-iso-9001" },
  ],
};

export default page;
