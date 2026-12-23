import { Building2, Share2, MonitorSmartphone, ShieldCheck, CloudUpload, Headphones } from "lucide-react";
import { useI18n } from "@/i18n/context";

// Un ícono por servicio, en el orden de services.items (sitio.json).
const icons = [Building2, Share2, MonitorSmartphone, ShieldCheck, CloudUpload, Headphones];

const ServicesGridSection = () => {
  const { services } = useI18n().t;
  return (
    <section id="servicios" className="bg-white py-12">
      <div className="container mx-auto px-4 max-w-7xl">
        <div className="mb-8 text-center">
          <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-blue-600">{services.eyebrow}</p>
          <h2 className="text-2xl font-bold text-navy-900 md:text-3xl">{services.title}</h2>
        </div>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {icons.map((Icon, i) => (
            <div key={i} className="flex flex-col items-center rounded-xl border border-gray-200 bg-white p-4 text-center shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-md">
              <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-lg bg-blue-50">
                <Icon className="h-6 w-6 text-blue-600" strokeWidth={1.5} />
              </div>
              <h3 className="mb-1 text-sm font-bold text-navy-900">{services.items[i].title}</h3>
              <p className="text-xs leading-snug text-gray-600">{services.items[i].desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ServicesGridSection;
