import type { MouseEvent } from "react";
import { LANGS, LANGUAGES, type Lang } from "@/i18n/config";
import { useI18n } from "@/i18n/context";
import { switchLanguage } from "@/i18n/preference";

/**
 * Selector de idioma del menú: una opción por idioma, con la activa resaltada. Son enlaces reales a la versión
 * equivalente de la página (funcionan sin JavaScript y se pueden abrir en otra pestaña); al pulsarlos, además, se guarda
 * la preferencia y se conserva la sección en la que está el visitante.
 */
const LanguageSwitcher = () => {
  const { lang, t, alternates } = useI18n();

  const choose = (e: MouseEvent, target: Lang) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (target !== lang) switchLanguage(target, alternates[target]);
  };

  return (
    <div role="group" aria-label={t.language.label} className="flex shrink-0 items-center rounded-full border border-[#0A192F]/10 bg-[#0A192F]/[0.04] p-0.5">
      {LANGS.map((option) => {
        const active = option === lang;
        return (
          <a
            key={option}
            href={alternates[option]}
            hrefLang={option}
            lang={option}
            aria-label={LANGUAGES[option].name}
            title={LANGUAGES[option].name}
            aria-current={active ? "true" : undefined}
            onClick={(e) => choose(e, option)}
            className={`flex h-9 min-w-9 items-center justify-center rounded-full px-2 text-xs font-semibold tracking-wide transition-colors duration-200 lg:h-8 ${
              active ? "bg-[#0052CC] text-white shadow-sm" : "text-[#0A192F]/70 hover:text-[#0052CC]"
            }`}
          >
            {LANGUAGES[option].label}
          </a>
        );
      })}
    </div>
  );
};

export default LanguageSwitcher;
