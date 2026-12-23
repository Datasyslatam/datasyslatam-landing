// Estructura de la página /servicios/digitalizacion-de-procesos: secciones, íconos, imágenes y enlaces, comunes a todos los idiomas.
// Los textos están en src/locales/<idioma>/paginas/digitalizacion-de-procesos.json, en el mismo orden (ver src/landing/pages.ts).
import digitalizacionProcesosHeroMovil from "@/assets/banners/digitalizacion-procesos-hero-movil.webp";
import digitalizacionProcesosHero from "@/assets/banners/digitalizacion-procesos-hero.webp";
import inteligencia from "@/assets/banners/inteligencia-artificial-hero.webp";
import transformacion from "@/assets/banners/transformacion-corporativo.webp";
import type { LandingStructure } from "../types";

const page: LandingStructure = {
  shareImage: { src: "/og-digitalizacion-procesos.jpg", width: 1200, height: 630 },
  heroImage: digitalizacionProcesosHero,
  heroImageMobile: digitalizacionProcesosHeroMovil,
  heroImagePosition: "70% center",
  secondaryCta: { href: "#como-funciona" },
  leadSubject: "Nuevo lead: Digitalización de procesos (sitio web)",
  leadAskPhone: true,
  schema: { type: "Service" },
  sections: [
    { kind: "problems", id: "trabaja-manual" },
    { kind: "cta", id: "diagnostico" },
    {
      kind: "services",
      id: "procesos",
      items: [
        { icon: "process" },
        { icon: "commercial" },
        { icon: "operations" },
        { icon: "inventory", href: "/producto/novix-erp" },
        { icon: "documents", href: "/producto/governex" },
      ],
    },
    {
      kind: "compare",
      id: "antes-y-despues",
      items: [
        { icon: "process" },
        { icon: "inventory" },
        { icon: "approval" },
        { icon: "commercial" },
        { icon: "documents" },
        { icon: "checklist" },
      ],
    },
    { kind: "steps", id: "como-funciona", layout: "line" },
    {
      kind: "cards",
      id: "soluciones-tecnologicas",
      items: [
        { icon: "form" },
        { icon: "web", href: "/servicios/desarrollo-software-medida" },
        { icon: "database" },
        { icon: "documents" },
        { icon: "approval" },
        { icon: "automation" },
        { icon: "integration" },
        { icon: "dashboard", href: "/servicios/analitica-de-datos" },
        { icon: "ai", href: "/servicios/inteligencia-artificial-empresas" },
      ],
    },
    { kind: "benefits", id: "beneficios" },
    { kind: "levels", id: "a-la-medida" },
    {
      kind: "cards",
      id: "por-que-datasys",
      items: [{ icon: "checklist" }, { icon: "layers" }, { icon: "fit" }, { icon: "idea" }, { icon: "support" }, { icon: "growth" }],
    },
    { kind: "cta", id: "siguiente-paso" },
  ],
  testimonials: [],
  related: [
    { href: "/#autodiagnostico" },
    { href: "/servicios/transformacion-digital" },
    { href: "/servicios/desarrollo-software-medida" },
    { href: "/producto/novix-erp" },
    { href: "/producto/governex" },
    { href: "/servicios/consultoria-iso-9001" },
    { href: "/blog/documentar-procesos-empresa-sin-papeles" },
  ],
};

export default page;
