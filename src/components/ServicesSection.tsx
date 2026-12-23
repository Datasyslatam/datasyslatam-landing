import { Code2, BrainCircuit, BarChart3, Settings, Rocket, ShieldCheck, ArrowRight, type LucideIcon } from "lucide-react";
import { useI18n } from "@/i18n/context";
import { LANDING_ROUTES, type LandingId } from "@/i18n/paths";

// Textos, en el mismo orden, en solutions.items (sitio.json).
const services: { icon: LucideIcon; color: string; tint: string; id: LandingId }[] = [
  {
    icon:  Code2,
    color: "text-blue-600",
    tint:  "bg-blue-50",
    id:    "desarrollo-software-medida",
  },
  {
    icon:  BrainCircuit,
    color: "text-purple-600",
    tint:  "bg-purple-50",
    id:    "inteligencia-artificial-empresas",
  },
  {
    icon:  BarChart3,
    color: "text-emerald-600",
    tint:  "bg-emerald-50",
    id:    "analitica-de-datos",
  },
  {
    icon:  Settings,
    color: "text-[#FF8024]",
    tint:  "bg-orange-50",
    id:    "digitalizacion-de-procesos",
  },
  {
    icon:  Rocket,
    color: "text-blue-600",
    tint:  "bg-blue-50",
    id:    "transformacion-digital",
  },
  {
    icon:  ShieldCheck,
    color: "text-red-500",
    tint:  "bg-red-50",
    id:    "gobernanza-ti",
  },
];

const ServicesSection = () => {
  const { lang, t } = useI18n();
  const { solutions } = t;
  return (
    <section id="soluciones" className="bg-white py-12">
      <div className="container mx-auto px-4 max-w-7xl">
        <div className="mb-8 text-center">
          <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-electric-400">{solutions.eyebrow}</p>
          <h2 className="text-2xl font-bold text-navy-900 md:text-3xl">{solutions.title}</h2>
          <p className="mx-auto mt-2 max-w-2xl text-sm text-gray-600">{solutions.intro}</p>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {services.map((svc, i) => (
            <div key={svc.id} className="flex flex-col items-center rounded-xl border border-gray-200 bg-white p-4 text-center shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-md">
              <div className={"mb-2 flex h-10 w-10 items-center justify-center rounded-lg " + svc.tint}>
                <svc.icon className={"h-6 w-6 " + svc.color} strokeWidth={1.5} />
              </div>
              <h3 className="mb-1 text-sm font-bold text-navy-900">{solutions.items[i].title}</h3>
              <p className="mb-2 text-xs leading-snug text-gray-600">{solutions.items[i].desc}</p>
              <a href={LANDING_ROUTES[svc.id][lang]} className="mt-auto inline-flex items-center gap-1 text-xs font-semibold text-blue-600 transition-colors hover:text-blue-700">
                {solutions.more} <ArrowRight className="h-3.5 w-3.5" />
              </a>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ServicesSection;
