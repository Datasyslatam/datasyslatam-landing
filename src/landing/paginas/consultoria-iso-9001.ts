// Estructura de la página /servicios/consultoria-iso-9001: secciones, íconos, imágenes y enlaces, comunes a todos los idiomas.
// Los textos están en src/locales/<idioma>/paginas/consultoria-iso-9001.json, en el mismo orden (ver src/landing/pages.ts).
import fundador from "@/assets/consultoria-fundador.webp";
import fundadorMovil from "@/assets/consultoria-fundador-movil.webp";
import inteligencia from "@/assets/banners/inteligencia-artificial-hero.webp";
import governexDashboard from "@/assets/governex/governex-dashboard.webp";
import type { LandingStructure } from "../types";

const page: LandingStructure = {
  shareImage: { src: "/og-consultoria-iso.jpg", width: 1200, height: 630 },
  heroImage: fundador,
  heroImageMobile: fundadorMovil,
  secondaryCta: { href: "#normas-iso" },
  leadSubject: "Nuevo lead: Consultoría ISO (sitio web)",
  leadFields: [{ name: "sector" }, { name: "estado" }],
  leadAskPhone: true,
  schema: { type: "Service" },
  sections: [
    { kind: "problems", id: "organizar-procesos" },
    { kind: "cta", id: "diagnostico" },
    { kind: "cards", id: "propuesta", items: [{ icon: "process" }, { icon: "checklist" }, { icon: "growth" }] },
    {
      kind: "services",
      id: "normas-iso",
      wide: true,
      items: [
        { id: "iso-9001", featured: true, icon: "checklist" },
        { id: "iso-14001", icon: "leaf" },
        { id: "iso-45001", icon: "hardhat" },
        { id: "iso-27001", icon: "lock" },
        { id: "iso-22301", icon: "continuity" },
        { id: "iso-21001", icon: "education" },
      ],
    },
    { kind: "text", id: "ediciones-vigentes", link: { href: "/blog/iso-9001-pymes-colombia-por-donde-empezar" } },
    { kind: "benefits", id: "que-logra" },
    { kind: "steps", id: "metodologia", layout: "line" },
    { kind: "text", id: "consultoria-y-certificacion" },
    { kind: "benefits", id: "adaptada-a-pymes" },
    { kind: "service", id: "sistemas-integrados" },
    {
      kind: "service",
      id: "digitalizacion",
      image: governexDashboard,
      width: 1892,
      height: 921,
      link: { href: "/producto/governex" },
    },
    {
      kind: "levels",
      id: "tres-niveles",
      items: [{}, { href: "/producto/governex" }, { href: "/servicios/analitica-de-datos" }],
    },
    { kind: "profile", id: "quien-lidera", image: fundador },
    {
      kind: "cards",
      id: "por-que-datasys",
      items: [{ icon: "fit" }, { icon: "process" }, { icon: "layers" }, { icon: "support" }, { icon: "checklist" }, { icon: "growth" }],
    },
    { kind: "cta", id: "siguiente-paso" },
  ],
  testimonials: [],
  related: [
    { href: "/#autodiagnostico" },
    { href: "/producto/governex" },
    { href: "/servicios/digitalizacion-de-procesos" },
    { href: "/servicios/analitica-de-datos" },
    { href: "/servicios/inteligencia-artificial-empresas" },
    { href: "/blog/proveedores-certificados-iso-9001-exigencias" },
    { href: "/blog/documentar-procesos-empresa-sin-papeles" },
  ],
};

export default page;
