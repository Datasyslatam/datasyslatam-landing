import { DEFAULT_LANG, LANGUAGES, type Lang } from "@/i18n/config";

// Se define en .env.local (local) o como variable del servicio en Railway. Ver .env.example.
const WEB3FORMS_KEY = import.meta.env.VITE_WEB3FORMS_ACCESS_KEY?.trim() ?? "";

export type SubmitResult = { ok: true } | { ok: false; reason: "config" | "api" | "network" };

/** Avisa en el asunto y en un campo cuando el visitante escribe desde una versión del sitio en otro idioma. */
const withLanguage = (fields: Record<string, string>, lang: Lang): Record<string, string> =>
  lang === DEFAULT_LANG ? fields : { ...fields, subject: `${fields.subject} [${LANGUAGES[lang].label}]`, idioma: LANGUAGES[lang].name };

/**
 * Envía un formulario a Web3Forms; los campos llegan tal cual en el correo de notificación.
 * Los mensajes para cada causa de error están en errors.submit (sitio.json).
 */
export const submitWeb3Forms = async (fields: Record<string, string>, lang: Lang): Promise<SubmitResult> => {
  if (!WEB3FORMS_KEY) {
    console.error("[Web3Forms] Falta VITE_WEB3FORMS_ACCESS_KEY en la configuración del build.");
    return { ok: false, reason: "config" };
  }
  try {
    const res = await fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ access_key: WEB3FORMS_KEY, botcheck: false, ...withLanguage(fields, lang) }),
    });
    const json = await res.json();
    if (json.success) return { ok: true };
    console.error("[Web3Forms] API error:", json);
    return { ok: false, reason: "api" };
  } catch (err) {
    console.error("[Web3Forms] Error de red:", err);
    return { ok: false, reason: "network" };
  }
};
