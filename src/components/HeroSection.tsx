import { AnimatePresence, m } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { type TouchEvent, useEffect, useRef, useState } from "react";
import tecnologia from "@/assets/banners/tecnologia-corporativo.webp";
import inteligencia from "@/assets/banners/inteligencia-corporativo.webp";
import gestion from "@/assets/banners/gestion-corporativo.webp";
import transformacion from "@/assets/banners/transformacion-corporativo.webp";
import tecnologiaMovil from "@/assets/banners/tecnologia-corporativo-movil.webp";
import inteligenciaMovil from "@/assets/banners/inteligencia-corporativo-movil.webp";
import gestionMovil from "@/assets/banners/gestion-corporativo-movil.webp";
import transformacionMovil from "@/assets/banners/transformacion-corporativo-movil.webp";
import { useI18n } from "@/i18n/context";
import { highlight } from "@/i18n/highlight";
import { fill } from "@/i18n/texts";
import { PremiumBackground, PremiumContent, premiumPhoto } from "./HeroPremium";
import { PymeBackground, PymeContent } from "./HeroPyme";
import { heroBtnBlue, heroBtnOutline } from "./heroButtons";
import { heroPhoto } from "./heroPhoto";
import ResponsiveImage, { MOBILE_IMAGE_QUERY } from "./ResponsiveImage";

// Diapositivas 3 a 6: misma composición (foto a todo lo ancho y texto a la izquierda). Sus textos, en el mismo orden,
// están en hero.banners (sitio.json).
const banners = [
  { image: tecnologia, imageMobile: tecnologiaMovil },
  { image: inteligencia, imageMobile: inteligenciaMovil },
  { image: gestion, imageMobile: gestionMovil },
  { image: transformacion, imageMobile: transformacionMovil },
];

type Banner = (typeof banners)[number];

const BannerBackground = ({ banner }: { banner: Banner }) => (
  <>
    <ResponsiveImage src={banner.image} mobileSrc={banner.imageMobile} alt="" decoding="async" className="h-full w-full object-cover object-center" />
    <div className="absolute inset-0 bg-gradient-to-r from-navy-900/95 via-navy-900/75 to-navy-900/30" />
    <div className="absolute inset-0 bg-gradient-to-t from-navy-900/70 via-transparent to-navy-900/20" />
  </>
);

const BannerContent = ({ index }: { index: number }) => {
  const { hero } = useI18n().t;
  const banner = hero.banners[index];
  return (
    <div className="max-w-2xl">
      <p className="label-corp text-electric-400 mb-4">{banner.eyebrow}</p>
      <h2 className="font-heading font-bold text-4xl sm:text-5xl md:text-6xl lg:text-7xl text-white leading-none tracking-tight mb-6">
        {banner.title.split("\n").map((line, i) => (<span key={i} className="block">{highlight(line, "text-[#FF8024]", "text-navy-200")}</span>))}
      </h2>
      <p className="text-base md:text-lg text-steel-200 leading-relaxed max-w-lg">{banner.text}</p>
      <div className="flex flex-wrap gap-4 mt-10">
        <a href="#servicios" className={heroBtnBlue}>
          {hero.seeServices}
          <ChevronRight size={16} aria-hidden="true" />
        </a>
        <a href="#contacto" className={heroBtnOutline}>
          {hero.talkToExpert}
        </a>
      </div>
    </div>
  );
};

/*
 * Todas las diapositivas comparten un mismo marco: el fondo se funde de una foto a la otra y el contenido sale y
 * entra deslizándose, igual en las seis. Los contenidos se apilan en la misma celda de una cuadrícula, así que el
 * héroe mide siempre lo que mide la diapositiva más alta: la barra de avance queda a la misma altura en todas y lo
 * que sigue en la página no sube ni baja al cambiar de diapositiva.
 */
const slides = [
  { background: <PymeBackground />, content: <PymeContent /> },
  { background: <PremiumBackground />, content: <PremiumContent /> },
  ...banners.map((banner, i) => ({ background: <BannerBackground banner={banner} />, content: <BannerContent index={i} /> })),
];

const TOTAL_SLIDES = slides.length;
const INTERVAL_MS = 8000;
// Distancia mínima del gesto de deslizar para cambiar de diapositiva.
const SWIPE_PX = 50;

// Fundido cruzado: el texto que sale se desvanece y se difumina mientras, en el mismo lugar y al mismo tiempo, el que
// entra aparece y se enfoca. Sin desplazamientos, para que el texto no salte de una diapositiva a otra.
const FADE = { duration: 0.7, ease: "easeInOut" } as const;
const contentVariants = {
  center: { opacity: 1, filter: "blur(0px)", transition: FADE },
  exit: { opacity: 0, filter: "blur(8px)", transition: FADE },
};

const HeroSection = () => {
  const { lang, t } = useI18n();
  const { hero } = t;
  const [active, setActive] = useState(0);
  const ref = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(true);
  // Se detiene mientras el foco está dentro del héroe (teclado, lector de pantalla o tras usar las flechas), para que
  // la diapositiva no cambie bajo el botón que el visitante está por usar (WCAG 2.2.2). No se pausa al pasar el
  // cursor: el héroe ocupa toda la pantalla y el carrusel dejaría de rotar.
  const [paused, setPaused] = useState(false);

  // Solo rota mientras el héroe está a la vista: no tiene sentido cambiar de diapositiva (ni gastar animaciones)
  // cuando el visitante ya está leyendo más abajo.
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.25 });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Cuando la página termina de cargar, descarga en segundo plano las fotos de las demás diapositivas (la versión
  // liviana en el celular) para que cada cambio de diapositiva se vea de inmediato.
  useEffect(() => {
    const mobile = window.matchMedia(MOBILE_IMAGE_QUERY).matches;
    const photo = heroPhoto(lang);
    const urls = [mobile ? photo.mobile : photo.full, ...(mobile ? [premiumPhoto.mobile] : []), ...banners.map((b) => (mobile ? b.imageMobile : b.image))];
    const preload = () => {
      urls.forEach((url) => (new Image().src = url));
      // La diapositiva 2 tiene dos tamaños: se descarga solo el que esta pantalla va a usar.
      if (!mobile) Object.assign(new Image(), { sizes: premiumPhoto.sizes, srcset: premiumPhoto.srcSet });
    };
    if (document.readyState === "complete") preload();
    else window.addEventListener("load", preload, { once: true });
    return () => window.removeEventListener("load", preload);
  }, [lang]);

  // Se reinicia en cada cambio de diapositiva para que la navegación manual tenga el intervalo completo.
  useEffect(() => {
    if (!visible || paused) return;
    const timer = window.setTimeout(() => {
      setActive((c) => (c + 1) % TOTAL_SLIDES);
    }, INTERVAL_MS);
    return () => window.clearTimeout(timer);
  }, [active, visible, paused]);

  const go = (dir: number) => {
    setActive((c) => (c + dir + TOTAL_SLIDES) % TOTAL_SLIDES);
  };

  // Deslizar el dedo en el celular cambia de diapositiva (allí no se muestran las flechas laterales).
  const touchX = useRef<number | null>(null);
  const onTouchStart = (e: TouchEvent<HTMLElement>) => {
    touchX.current = e.touches[0].clientX;
  };
  const onTouchEnd = (e: TouchEvent<HTMLElement>) => {
    if (touchX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchX.current;
    touchX.current = null;
    if (Math.abs(dx) > SWIPE_PX) go(dx < 0 ? 1 : -1);
  };

  const running = visible && !paused;
  const arrow =
    "absolute top-1/2 z-20 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-navy-900/40 text-white backdrop-blur-sm transition-colors duration-200 hover:border-primary hover:bg-primary sm:flex";

  return (
    <section
      ref={ref}
      id="inicio"
      aria-roledescription={hero.carousel}
      aria-label={hero.label}
      onFocus={() => setPaused(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node | null) && setPaused(false)}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
      className="relative flex min-h-[calc(100svh-72px)] flex-col overflow-hidden bg-navy-900 text-white"
    >
      {/* Fondo a todo el ancho: la foto entra con un fundido y un acercamiento lento (se omite si el visitante prefiere
          menos movimiento: MotionConfig reducedMotion="user" en App.tsx). */}
      <AnimatePresence initial={false}>
        <m.div key={active} aria-hidden="true" className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.9, ease: "easeInOut" }}>
          <m.div className="absolute inset-0" initial={{ scale: 1.06 }} animate={{ scale: 1 }} transition={{ duration: INTERVAL_MS / 1000 + 1, ease: "easeOut" }}>
            {slides[active].background}
          </m.div>
        </m.div>
      </AnimatePresence>

      {/* Las diapositivas se apilan en la misma celda y todas arrancan arriba de ella (self-start): el antetítulo y el
          título quedan a la misma altura en todas. El bloque, que mide lo de la diapositiva más alta, se centra en el
          alto que sobra; abajo queda espacio para los indicadores y a los lados para las flechas. */}
      <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 flex-col px-6 pt-10 pb-20 sm:px-20 [@media(max-height:720px)]:pt-6 [@media(max-height:720px)]:pb-16">
        <div className="flex flex-1 items-center">
          <div className="grid w-full">
            {slides.map((slide, i) => {
              const isActive = i === active;
              return (
                <m.div
                  key={i}
                  variants={contentVariants}
                  initial={false}
                  animate={isActive ? "center" : "exit"}
                  aria-hidden={!isActive || undefined}
                  // inert: las diapositivas ocultas no reciben el foco del teclado ni clics mientras se desvanecen.
                  {...(isActive ? {} : { inert: "" })}
                  className={`[grid-area:1/1] self-start ${isActive ? "" : "pointer-events-none"}`}
                >
                  {slide.content}
                </m.div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Flechas laterales, centradas en el alto del héroe (desde 640 px; en el celular se desliza el dedo). */}
      <button type="button" onClick={() => go(-1)} aria-label={hero.previous} className={`${arrow} left-4 lg:left-6`}>
        <ChevronLeft className="h-6 w-6" aria-hidden="true" />
      </button>
      <button type="button" onClick={() => go(1)} aria-label={hero.next} className={`${arrow} right-4 lg:right-6`}>
        <ChevronRight className="h-6 w-6" aria-hidden="true" />
      </button>

      {/* Indicadores: uno por diapositiva. El activo es más largo y se llena en naranja mientras corre el tiempo de la
          diapositiva; se reinicia (igual que el temporizador) cuando el carrusel se detiene y vuelve a andar. */}
      <div className="absolute inset-x-0 bottom-6 z-20 flex justify-center gap-2 [@media(max-height:720px)]:bottom-4">
        {slides.map((_, i) => {
          const isActive = i === active;
          return (
            <button
              key={i}
              type="button"
              onClick={() => setActive(i)}
              aria-label={fill(hero.position, { n: i + 1, total: TOTAL_SLIDES })}
              aria-current={isActive || undefined}
              className="group flex h-6 items-center"
            >
              <span className={`relative block h-1 overflow-hidden rounded-full bg-white/35 transition-all duration-500 group-hover:bg-white/60 ${isActive ? "w-12" : "w-6"}`}>
                {isActive && (
                  <span
                    key={`${active}-${running}`}
                    className="absolute inset-0 origin-left rounded-full bg-[#FF8024] motion-safe:animate-[hero-progress_linear_forwards]"
                    style={{ animationDuration: `${INTERVAL_MS}ms`, animationPlayState: running ? "running" : "paused" }}
                  />
                )}
              </span>
            </button>
          );
        })}
      </div>
      <p className="sr-only" aria-live={running ? "off" : "polite"}>{fill(hero.position, { n: active + 1, total: TOTAL_SLIDES })}</p>
      <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-navy-700 to-transparent" />
    </section>
  );
};

export default HeroSection;
