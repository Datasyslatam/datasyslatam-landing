// Estructura de la página /producto/novix-erp: secciones, íconos, imágenes y enlaces, comunes a todos los idiomas.
// Los textos están en src/locales/<idioma>/paginas/novix-erp.json, en el mismo orden (ver src/landing/pages.ts).
import novixDashboard from "@/assets/novix/novix-dashboard.webp";
import novixEquiposSinFondo from "@/assets/novix/novix-equipos-sin-fondo.webp";
import novixPlanCuentas from "@/assets/novix/novix-plan-cuentas.webp";
import novixRoles from "@/assets/novix/novix-roles.webp";
import type { LandingStructure } from "../types";

const page: LandingStructure = {
  heroImage: novixDashboard,
  heroMockup: novixEquiposSinFondo,
  leadSubject: "Nuevo lead: Novix ERP, demostración (sitio web)",
  schema: { type: "SoftwareApplication", category: "BusinessApplication" },
  sections: [
    { kind: "text", id: "que-es" },
    { kind: "cards", id: "problemas" },
    { kind: "cards", id: "beneficios" },
    { kind: "cards", id: "modulos" },
    { kind: "showcase", id: "indicadores", image: novixDashboard, width: 1582, height: 872 },
    { kind: "showcase", id: "contabilidad", image: novixPlanCuentas, width: 1262, height: 836, reverse: true },
    { kind: "showcase", id: "roles", image: novixRoles, width: 1242, height: 786 },
    { kind: "steps", id: "diferenciadores" },
    { kind: "cards", id: "sectores" },
    { kind: "text", id: "educacion", link: { href: "/producto/edunexo" } },
    { kind: "cards", id: "experiencia" },
  ],
  testimonials: [],
  related: [
    { href: "/servicios/digitalizacion-de-procesos" },
    { href: "/servicios/consultoria-iso-9001" },
    { href: "/servicios/analitica-de-datos" },
  ],
};

export default page;
