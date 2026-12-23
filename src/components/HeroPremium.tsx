import evolucion from "@/assets/hero-evolucion-digital.webp";
import evolucionMovil from "@/assets/hero-evolucion-digital-movil.webp";
import { useI18n } from "@/i18n/context";
import { highlight } from "@/i18n/highlight";
import { heroBtnBlue, heroBtnOutline } from "./heroButtons";
import ResponsiveImage from "./ResponsiveImage";

/** Foto de la diapositiva 2 (también se descarga por adelantado en HeroSection). */
export const premiumPhoto = { full: evolucion, mobile: evolucionMovil };

/** Fondo de la diapositiva 2: foto a todo el ancho (1600×900), oscurecida hacia la izquierda, donde va el texto. */
export const PremiumBackground = () => (
  <>
    <ResponsiveImage src={evolucion} mobileSrc={evolucionMovil} alt="" width={1600} height={900} decoding="async" className="h-full w-full object-cover object-center" />
    <div className="absolute inset-0 bg-gradient-to-r from-navy-900/95 via-navy-900/75 to-navy-900/30" />
    <div className="absolute inset-0 bg-gradient-to-t from-navy-900/70 via-transparent to-navy-900/20" />
  </>
);

/** Contenido de la diapositiva 2. */
export const PremiumContent = () => {
  const { premium } = useI18n().t.hero;
  return (
    <div className="max-w-2xl">
      <p className="label-corp text-electric-400 mb-4">{premium.eyebrow}</p>
      <h2 className="font-heading font-bold text-4xl sm:text-5xl md:text-6xl lg:text-7xl text-white leading-none tracking-tight mb-6">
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
