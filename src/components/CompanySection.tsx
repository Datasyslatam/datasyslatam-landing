import { Clock, ShieldCheck, User, Check } from "lucide-react";
import { useI18n } from "@/i18n/context";
import companyScene from "@/assets/company-scene.webp";

// Un ícono por cifra, en el orden de company.metrics (sitio.json).
const metricIcons = [Clock, ShieldCheck, User, ShieldCheck];

const CompanySection = () => {
  const { company } = useI18n().t;
  return (
    <section id="nosotros" className="bg-white py-16">
      <div className="container mx-auto px-4 max-w-7xl">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          <div className="flex flex-col">
            <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-blue-600">{company.eyebrow}</p>
            <h2 className="mb-4 text-2xl font-bold text-navy-900 md:text-3xl">{company.title}</h2>
            <p className="mb-6 text-gray-600">{company.intro}</p>
            <ul className="mb-5 space-y-2.5">
              {company.points.map((pt) => (
                <li key={pt.title} className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-600">
                    <Check className="h-4 w-4 text-white" strokeWidth={3} />
                  </span>
                  <span className="text-sm text-gray-700"><span className="font-bold text-[#0A192F]">{pt.title}</span> {pt.desc}</span>
                </li>
              ))}
            </ul>
            <div className="mt-auto">
              <a href="#contacto" className="inline-flex items-center justify-center rounded-lg border border-blue-600 px-5 py-2.5 text-sm font-semibold text-blue-600 transition duration-300 hover:bg-blue-50">{company.cta}</a>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {metricIcons.map((Icon, i) => (
              <div key={i} className="flex flex-col items-center justify-center rounded-xl border border-gray-200 bg-white p-6 text-center shadow-sm">
                <Icon className="mb-3 h-8 w-8 text-blue-600" strokeWidth={1.5} />
                <span className="text-3xl font-bold text-navy-900">{company.metrics[i].value}</span>
                <span className="mt-1 text-xs leading-snug text-gray-600">{company.metrics[i].label}</span>
              </div>
            ))}
          </div>

          <div className="overflow-hidden rounded-2xl shadow-md">

            <img
              src={companyScene}
              alt={company.photoAlt}
              width={900}
              height={1101}
              loading="lazy"
              decoding="async"
              className="h-full min-h-[360px] w-full object-cover"
            />
             
          </div>
        </div>
      </div>
    </section>
  );
};

export default CompanySection;
