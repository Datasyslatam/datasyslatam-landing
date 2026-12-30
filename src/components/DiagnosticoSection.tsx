import { m } from "framer-motion";
import { ArrowRight, BarChart3, ClipboardList, Gauge, type LucideIcon } from "lucide-react";
import equipo from "@/assets/autodiagnostico-equipo.webp";
import equipoMovil from "@/assets/autodiagnostico-equipo-movil.webp";
import { useI18n } from "@/i18n/context";
import { highlight } from "@/i18n/highlight";
import { AUTODIAGNOSTICO_HASH } from "./autodiagnostico/hash";
import { heroBtnOrange } from "./heroButtons";
import ResponsiveImage from "./ResponsiveImage";

// Lo que entrega el informe, en el mismo orden que diagnosis.benefits (sitio.json).
const BENEFIT_ICONS: LucideIcon[] = [Gauge, BarChart3, ClipboardList];

// Muestra ilustrativa del informe del autodiagnóstico ISO 9001 (no es un resultado real).
const weakPercents = [0, 7, 27];

const LEVELS = 5;
const SAMPLE_LEVEL = 2;

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } },
};

/** Tarjeta con el ejemplo de resultado: muestra qué se recibe antes de pedir los 10 minutos. */
const SampleReport = () => {
  const { sample } = useI18n().t.diagnosis;
  return (
    <aside aria-label={sample.label} className="w-full rounded-2xl border border-white/60 bg-white/95 p-5 text-[#0b2a5e] shadow-2xl sm:p-6 md:max-w-md lg:max-w-sm lg:justify-self-end">
      <div className="mb-4 flex items-center justify-between gap-3">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-steel-500">{sample.eyebrow}</p>
        <span className="rounded-full bg-orange-100 px-3 py-1 text-xs font-semibold text-[#B5560B]">{sample.badge}</span>
      </div>
      <h3 className="mb-1 text-lg font-bold leading-snug sm:text-xl">{highlight(sample.level, "text-[#B5560B]")}</h3>
      <p className="mb-3 text-sm font-semibold">{sample.compliance}</p>
      <div className="mb-5 flex gap-1.5" aria-hidden="true">
        {Array.from({ length: LEVELS }, (_, i) => (
          <span key={i} className={"h-1.5 flex-1 rounded-full " + (i < SAMPLE_LEVEL ? "bg-[#F28C28]" : "bg-gray-200")} />
        ))}
      </div>
      <p className="mb-3 text-sm font-bold">{sample.weakTitle}</p>
      <ul className="mb-5 space-y-2.5 text-sm text-[#0b2a5e]/90">
        {sample.chapters.map((name, i) => (
          <li key={name}>
            <div className="mb-1 flex justify-between gap-3">
              <span>{name}</span>
              <span className="font-bold text-[#B5560B]">{weakPercents[i]}%</span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-gray-200" aria-hidden="true">
              <div className="h-1.5 rounded-full bg-[#F28C28]" style={{ width: `${Math.max(weakPercents[i], 2)}%` }} />
            </div>
          </li>
        ))}
      </ul>
      <p className="border-t border-gray-200 pt-4 text-sm leading-relaxed">
        <strong>{sample.nextStep}</strong> {sample.nextStepText}
      </p>
    </aside>
  );
};

/** Invitación al autodiagnóstico ISO 9001, debajo de «¿Le suena familiar?». */
const DiagnosticoSection = () => {
  const { diagnosis, common } = useI18n().t;
  return (
    <section aria-labelledby="diagnosis-title" className="relative overflow-hidden bg-[#0b2a5e] py-16 text-white md:py-20">
      {/* La foto mide 1200 px: no se estira más de 1400 y sus bordes se funden con el azul, para que no pierda nitidez en monitores grandes. */}
      <div aria-hidden="true" className="absolute inset-0 mx-auto max-w-[1400px] min-[1400px]:[mask-image:linear-gradient(to_right,transparent,black_18%,black_82%,transparent)]">
        <ResponsiveImage src={equipo} mobileSrc={equipoMovil} alt="" width={1200} height={805} loading="lazy" decoding="async" className="h-full w-full object-cover object-[center_60%]" />
      </div>
      <div aria-hidden="true" className="absolute inset-0 bg-[#0b2a5e]/90 lg:bg-transparent lg:bg-gradient-to-r lg:from-[#0b2a5e] lg:from-20% lg:via-[#0b2a5e]/75 lg:via-45% lg:to-[#0b2a5e]/20 lg:to-65%" />

      <div className="container relative z-10 mx-auto max-w-7xl px-4">
        <m.div
          variants={{ hidden: {}, show: { transition: { staggerChildren: 0.12 } } }}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.2 }}
          className="grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-center"
        >
          <m.div variants={fadeUp} className="max-w-xl">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#FF9A4D]">{diagnosis.eyebrow}</p>
            <h2 id="diagnosis-title" className="mb-4 text-3xl font-bold leading-tight md:text-4xl">
              {highlight(diagnosis.title, "text-[#FF9A4D]")}
            </h2>
            <p className="mb-7 text-base leading-relaxed text-white/85 md:text-lg">{diagnosis.text}</p>
            <ul className="mb-8 space-y-4">
              {diagnosis.benefits.map(({ title, text }, i) => {
                const Icon = BENEFIT_ICONS[i];
                return (
                  <li key={title} className="flex gap-4">
                    <span aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/10 ring-1 ring-white/20">
                      <Icon className="h-5 w-5 text-[#FF9A4D]" strokeWidth={1.75} />
                    </span>
                    <span>
                      <span className="block font-semibold">{title}</span>
                      <span className="block text-sm leading-relaxed text-white/80">{text}</span>
                    </span>
                  </li>
                );
              })}
            </ul>
            <a href={AUTODIAGNOSTICO_HASH} className={`${heroBtnOrange} btn-shine`}>
              {common.selfAssessmentCta}
              <ArrowRight size={16} aria-hidden="true" />
            </a>
            <p className="mt-4 text-sm text-white/75">{diagnosis.note}</p>
          </m.div>
          <m.div variants={fadeUp} className="grid">
            <SampleReport />
          </m.div>
        </m.div>
      </div>
    </section>
  );
};

export default DiagnosticoSection;
