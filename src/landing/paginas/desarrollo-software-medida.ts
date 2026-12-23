// Estructura de la página /servicios/desarrollo-software-medida: secciones, íconos, imágenes y enlaces, comunes a todos los idiomas.
// Los textos están en src/locales/<idioma>/paginas/desarrollo-software-medida.json, en el mismo orden (ver src/landing/pages.ts).
import desarrolloSoftwareHeroMovil from "@/assets/banners/desarrollo-software-hero-movil.webp";
import desarrolloSoftwareHero from "@/assets/banners/desarrollo-software-hero.webp";
import asistenteNovaMovil from "@/assets/banners/asistente-nova-movil.webp";
import inteligencia from "@/assets/banners/inteligencia-artificial-hero.webp";
import tecnologia from "@/assets/banners/tecnologia-corporativo.webp";
import novixRoles from "@/assets/novix/novix-roles.webp";
import governexRiesgos from "@/assets/governex/governex-riesgos.webp";
import type { LandingStructure } from "../types";

const page: LandingStructure = {
  shareImage: { src: "/og-desarrollo-software.jpg", width: 1200, height: 630 },
  heroImage: desarrolloSoftwareHero,
  heroImageMobile: desarrolloSoftwareHeroMovil,
  heroImagePosition: "65% center",
  secondaryCta: { href: "#nuestros-servicios" },
  leadSubject: "Nuevo lead: Desarrollo de software a la medida (sitio web)",
  schema: { type: "Service" },
  sections: [
    {
      kind: "services",
      id: "nuestros-servicios",
      items: [
        { icon: "web", href: "#aplicaciones-web" },
        { icon: "ai", href: "#asistentes-ia" },
        { icon: "software", href: "#software-a-la-medida" },
      ],
    },
    { kind: "service", id: "aplicaciones-web", image: novixRoles, width: 1242, height: 786 },
    {
      kind: "service",
      id: "asistentes-ia",
      image: asistenteNovaMovil,
      width: 1200,
      height: 800,
      reverse: true,
      link: { href: "/servicios/inteligencia-artificial-empresas" },
    },
    {
      kind: "service",
      id: "software-a-la-medida",
      image: governexRiesgos,
      width: 1885,
      height: 916,
      link: { href: "/servicios/digitalizacion-de-procesos" },
    },
    {
      kind: "cards",
      id: "casos-de-uso",
      items: [
        { icon: "process" },
        { icon: "automation" },
        { icon: "search" },
        { icon: "platform" },
        { icon: "integration" },
        { icon: "portal" },
      ],
    },
    {
      kind: "cards",
      id: "soluciones-desarrolladas",
      items: [{ icon: "platform", href: "/producto/novix-erp" }, { icon: "checklist", href: "/producto/governex" }, { icon: "ai" }],
    },
    { kind: "steps", id: "metodologia" },
    { kind: "chips", id: "tecnologias" },
    {
      kind: "cards",
      id: "por-que-datasys",
      items: [{ icon: "fit" }, { icon: "layers" }, { icon: "checklist" }, { icon: "user" }, { icon: "support" }, { icon: "growth" }],
    },
    { kind: "cta", id: "su-proyecto" },
  ],
  testimonials: [],
  related: [
    { href: "/servicios/inteligencia-artificial-empresas" },
    { href: "/servicios/digitalizacion-de-procesos" },
    { href: "/servicios/analitica-de-datos" },
    { href: "/producto/novix-erp" },
    { href: "/producto/governex" },
    { href: "/blog?categoria=tecnologia" },
  ],
};

export default page;
