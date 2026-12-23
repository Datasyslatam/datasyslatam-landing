import { m } from "framer-motion";
import fundador from "@/assets/consultoria-fundador.webp";
import { useI18n } from "@/i18n/context";
import { LANDING_ROUTES } from "@/i18n/paths";
import { heroBtnOrange } from "./heroButtons";

const NORMAS = ["ISO 9001", "ISO 14001", "ISO 45001", "ISO 27001", "ISO 22301", "ISO 21001"];

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } },
};

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1 } },
};

const ConsultoriaSection = () => {
  const { lang, t } = useI18n();
  const { consulting } = t;
  return (
    <section id="consultoria" aria-labelledby="consultoria-title" className="bg-[#f5f7fb] py-16 md:py-20">
      <div className="container mx-auto px-4 max-w-7xl">
        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-14">
          {/* Foto: entra desde la izquierda, hace un zoom suave al pasar el cursor y en escritorio ocupa el alto del texto */}
          <m.figure
            initial={{ opacity: 0, x: -32 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="group overflow-hidden rounded-2xl shadow-card"
          >
            <img
              src={fundador}
              alt={consulting.photoAlt}
              width={1200}
              height={800}
              loading="lazy"
              decoding="async"
              className="h-80 w-full object-cover object-[35%_center] transition-transform duration-700 ease-out group-hover:scale-105 sm:h-96 lg:h-full lg:min-h-[520px]"
            />
          </m.figure>

          <m.div variants={stagger} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.2 }}>
            <m.p variants={fadeUp} className="mb-3 text-sm font-bold uppercase tracking-[0.12em] text-[#B5560B]">
              {consulting.eyebrow}
            </m.p>
            {/* Mismo estilo que el título de "Nuestras soluciones" */}
            <m.h2 variants={fadeUp} id="consultoria-title" className="mb-5 text-2xl font-bold text-navy-900 md:text-3xl">
              {consulting.title}
            </m.h2>
            <m.p variants={fadeUp} className="mb-3 text-lg font-bold text-[#0b2a5e]">
              Armando José López González
            </m.p>
            {/* Justificado con guiones automáticos (según el idioma de la página) para evitar huecos entre palabras en pantallas estrechas */}
            <m.p variants={fadeUp} className="mb-4 text-justify hyphens-auto text-base leading-relaxed text-[#0b2a5e]/80">
              {consulting.paragraphs[0]}
            </m.p>
            <m.p variants={fadeUp} className="mb-6 text-justify hyphens-auto text-base leading-relaxed text-[#0b2a5e]/80">
              {consulting.paragraphs[1]}
            </m.p>

            <m.div
              variants={fadeUp}
              className="mb-6 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-md"
            >
              <h3 className="mb-1.5 text-base font-bold text-[#0b2a5e]">{consulting.trainingTitle}</h3>
              <p className="text-sm leading-relaxed text-[#0b2a5e]/75">
                {consulting.trainingText}
              </p>
            </m.div>

            <m.ul variants={stagger} aria-label={consulting.standardsLabel} className="flex flex-wrap gap-2.5">
              {NORMAS.map((norma) => (
                <m.li
                  key={norma}
                  variants={fadeUp}
                  className="rounded-full bg-blue-100/70 px-4 py-1.5 text-sm font-bold text-[#0b2a5e] transition-colors hover:bg-blue-200/70"
                >
                  {norma}
                </m.li>
              ))}
            </m.ul>

            <m.a
              variants={fadeUp}
              href={LANDING_ROUTES["consultoria-iso-9001"][lang]}
              className={`${heroBtnOrange} btn-shine mt-6 animate-cta-glow hover:animate-none motion-reduce:animate-none`}
            >
              {consulting.cta} <span aria-hidden="true">→</span>
            </m.a>
          </m.div>
        </div>
      </div>
    </section>
  );
};

export default ConsultoriaSection;
