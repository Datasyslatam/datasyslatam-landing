import equipo from "@/assets/hero-equipo-digital.webp";
import equipo1600 from "@/assets/hero-equipo-digital-1600.webp";
import equipoMovil from "@/assets/hero-equipo-digital-movil.webp";
import { useI18n } from "@/i18n/context";
import { highlight } from "@/i18n/highlight";
import { heroBtnBlue, heroBtnOutline } from "./heroButtons";
import ResponsiveImage from "./ResponsiveImage";

/**
 * Foto de la diapositiva 2 (también se descarga por adelantado en HeroSection). El navegador elige entre 1600 y 2560 px
 * según la pantalla, para que se vea nítida también en monitores grandes y de alta densidad.
 */
export const premiumPhoto = {
  full: equipo,
  mobile: equipoMovil,
  srcSet: `${equipo1600} 1600w, ${equipo} 2560w`,
  sizes: "(max-width: 1023px) 250vw, 110vw",
};

/**
 * Fondo de la diapositiva 2. La foto es muy apaisada (2,4:1) y su escena ocupa la mitad derecha. En escritorio se
 * muestra completa, apoyada abajo y a la derecha: si llenara todo el alto, las personas quedarían detrás del título y
 * las figuras de la derecha se cortarían. Arriba se funde con el azul del héroe. En tableta y celular llena el fondo.
 */
export const PremiumBackground = () => (
  <>
    <div className="absolute inset-0 lg:top-auto lg:aspect-[2560/1069] lg:min-h-[75%] lg:w-full lg:[mask-image:linear-gradient(to_bottom,transparent,black_26%)]">
      <ResponsiveImage
        src={premiumPhoto.full}
        mobileSrc={premiumPhoto.mobile}
        srcSet={premiumPhoto.srcSet}
        sizes={premiumPhoto.sizes}
        alt=""
        width={2560}
        height={1069}
        decoding="async"
        className="h-full w-full object-cover object-center md:object-[72%_center] lg:object-right"
      />
    </div>
    <div className="absolute inset-0 bg-gradient-to-b from-navy-900/85 via-navy-900/80 to-navy-900/40 lg:bg-gradient-to-r lg:from-navy-900 lg:from-10% lg:via-navy-900/75 lg:via-45% xl:via-navy-900/60 lg:to-transparent lg:to-70%" />
    <div className="absolute inset-0 bg-gradient-to-t from-navy-900/60 via-transparent via-30% to-transparent" />
  </>
);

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
