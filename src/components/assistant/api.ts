// Cliente del asistente: habla con /api/chat (server/chat.mjs), que es quien llama a Gemini.
import type { Lang } from "@/i18n/config";

export type AssistantAction = "whatsapp" | "mensaje" | "agendar" | "autodiagnostico";

/** Mensajes que escribe el navegador, no el modelo. Se guardan por su clave en asistente.json para mostrarlos en el idioma de la página. */
export type LocalMessage = "greeting" | "errorRate" | "errorUnavailable";

export interface ChatMessage {
  role: "user" | "assistant";
  text: string;
  actions?: AssistantAction[];
  suggestions?: string[];
  /** Mensaje del navegador (saludo, avisos de error): su texto sale de asistente.json y no se envía al modelo. */
  local?: LocalMessage;
}

export type AskResult =
  | { ok: true; message: ChatMessage }
  | { ok: false; reason: "errorRate" | "errorUnavailable" };

export const askAssistant = async (history: ChatMessage[], lang: Lang): Promise<AskResult> => {
  const messages = history.filter((m) => !m.local).map(({ role, text }) => ({ role, text }));
  try {
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages, lang }),
      signal: AbortSignal.timeout(60_000),
    });
    if (res.status === 429) return { ok: false, reason: "errorRate" };
    if (!res.ok) return { ok: false, reason: "errorUnavailable" };
    const data = await res.json();
    return {
      ok: true,
      message: { role: "assistant", text: data.answer, actions: data.actions ?? [], suggestions: data.suggestions ?? [] },
    };
  } catch {
    return { ok: false, reason: "errorUnavailable" };
  }
};

/** La conversación en texto plano, para adjuntarla al correo o al mensaje de WhatsApp. */
export const transcriptText = (history: ChatMessage[], maxTurns = 10) =>
  history
    .filter((m) => !m.local)
    .slice(-maxTurns)
    .map((m) => `${m.role === "user" ? "Visitante" : "Nova (asistente)"}: ${m.text}`)
    .join("\n\n");
