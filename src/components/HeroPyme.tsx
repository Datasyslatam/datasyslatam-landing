import { heroBtnBlue, heroBtnOrange } from "./heroButtons";
import { useI18n } from "@/i18n/context";
import { highlight } from "@/i18n/highlight";
import { whatsappUrl } from "@/lib/whatsapp";
import { AUTODIAGNOSTICO_HASH } from "./autodiagnostico/hash";

/** Contenido de la diapositiva 1 (la principal: su título es el h1 de la página). */
export const PymeContent = () => {
  const { t } = useI18n();
  const { pyme } = t.hero;
  return (
    // En escritorio es más angosto que las demás diapositivas para que el título no tape las figuras de la foto.
    <div className="max-w-2xl lg:max-w-[480px] xl:max-w-[616px]">
      {/* En el celular el antetítulo completo pasaba a dos líneas y bajaba el título respecto a las demás diapositivas. */}
      <p className="label-corp text-electric-400 mb-4">
        <span className="sm:hidden">{pyme.eyebrowShort}</span>
        <span className="hidden sm:inline">{pyme.eyebrow}</span>
      </p>
      <h1 className="font-heading font-bold text-4xl sm:text-5xl xl:text-6xl text-white leading-[1.05] tracking-tight mb-6">
        {highlight(pyme.title, "text-[#FF8024]")}
      </h1>
      <p className="mb-8 max-w-xl text-base md:text-lg leading-relaxed text-white/80">
        {pyme.text}
      </p>
      {/* En escritorio, lado a lado: apilados alargaban la diapositiva y la barra de avance no cabía en portátiles. */}
      <div className="flex flex-col items-start gap-4 lg:flex-row lg:flex-wrap lg:items-center">
        {/* CTA principal: pulsa suavemente para llamar la atención (solo halo, sin movimiento, si el usuario lo prefiere); se detiene al pasar el cursor. */}
        <a href={AUTODIAGNOSTICO_HASH} className={`${heroBtnOrange} btn-shine animate-cta-pulse motion-reduce:animate-cta-glow hover:animate-none`}>
          {pyme.cta}
        </a>
        <a href={whatsappUrl(pyme.whatsappText)} target="_blank" rel="noopener noreferrer" className={heroBtnBlue}>
          {t.common.talkOnWhatsapp}
        </a>
      </div>
    </div>
  );
};
