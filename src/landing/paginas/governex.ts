// Estructura de la página /producto/governex: secciones, íconos, imágenes y enlaces, comunes a todos los idiomas.
// Los textos están en src/locales/<idioma>/paginas/governex.json, en el mismo orden (ver src/landing/pages.ts).
import governexDashboard from "@/assets/governex/governex-dashboard.webp";
import appGovernexSinFondo from "@/assets/banners/app-governex-sin-fondo.webp";
import governexMapaProcesos from "@/assets/governex/governex-mapa-procesos.webp";
import governexRiesgos from "@/assets/governex/governex-riesgos.webp";
import governexRoles from "@/assets/governex/governex-roles.webp";
import type { LandingStructure } from "../types";

const page: LandingStructure = {
  heroImage: governexDashboard,
  heroMockup: appGovernexSinFondo,
  leadSubject: "Nuevo lead: Governex, demostración (sitio web)",
  schema: { type: "SoftwareApplication", category: "BusinessApplication" },
  sections: [
    { kind: "cards", id: "problemas" },
    { kind: "steps", id: "solucion" },
    { kind: "cards", id: "modulos" },
    { kind: "showcase", id: "contexto", image: governexMapaProcesos, width: 1900, height: 910 },
    { kind: "showcase", id: "riesgos", image: governexRiesgos, width: 1885, height: 916, reverse: true },
    { kind: "showcase", id: "roles", image: governexRoles, width: 1900, height: 918 },
    { kind: "cards", id: "informacion-documentada" },
    { kind: "cards", id: "iso-9001" },
    { kind: "cards", id: "ia" },
    { kind: "chips", id: "beneficios" },
    { kind: "cards", id: "para-quien" },
    { kind: "cards", id: "diferenciadores" },
    { kind: "text", id: "respaldo", link: { href: "/servicios/consultoria-iso-9001" } },
  ],
  testimonials: [],
  related: [
    { href: "/servicios/consultoria-iso-9001" },
    { href: "/producto/novix-erp" },
    { href: "/blog/documentar-procesos-empresa-sin-papeles" },
  ],
};

export default page;
