import { useI18n } from "@/i18n/context";
import { highlight } from "@/i18n/highlight";
import { heroBtnBlue, heroBtnOutline } from "./heroButtons";

/** Contenido de la diapositiva 2. */
export const PremiumContent = () => {
  const { premium } = useI18n().t.hero;
  return (
    <div className="max-w-2xl">
      <p className="label-corp text-electric-400 mb-4">{premium.eyebrow}</p>
      {/* En escritorio el título es más angosto que en las demás diapositivas para que no tape el rostro de la foto. */}
      <h2 className="font-heading font-bold text-4xl sm:text-5xl md:text-6xl lg:max-w-[600px] lg:text-7xl text-white leading-none tracking-tight mb-6">
        {highlight(premium.title, "text-[#FF8024]")}
      </h2>
      <p className="mb-8 text-base md:text-lg text-steel-200 leading-relaxed max-w-lg">
        {premium.text}
      </p>
      <div className="flex flex-wrap gap-4">
        <a href="#soluciones" className={heroBtnBlue}>{premium.solutions}</a>
        <a href="#contacto" className={heroBtnOutline}>{premium.contact}</a>
      </div>
    </div>
  );
};
