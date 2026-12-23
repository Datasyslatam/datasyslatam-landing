import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import {
  ArrowLeft,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  ClipboardCheck,
  Home,
  Mail,
  MessageCircle,
  MessagesSquare,
  Send,
  Sparkles,
  X,
} from "lucide-react";
import logoImg from "@/assets/logo-datasyslatam.webp";
import { whatsappUrl } from "@/lib/whatsapp";
import { useI18n } from "@/i18n/context";
import { blogPath } from "@/i18n/paths";
import { fill, type AssistantTexts } from "@/i18n/texts";
import { submitWeb3Forms } from "@/lib/web3forms";
import { AUTODIAGNOSTICO_HASH } from "@/components/autodiagnostico/hash";
import { askAssistant, transcriptText, type AssistantAction, type ChatMessage, type LocalMessage } from "./api";
import RichText from "./RichText";
import NovaAvatar from "./NovaAvatar";

const STORAGE_KEY = "datasys-assistant";
const MAX_CHARS = 800;

/** Mensajes del navegador: el texto (y las sugerencias del saludo) se toman de asistente.json al mostrarlos. */
const localMessage = (local: LocalMessage): ChatMessage => ({
  role: "assistant",
  local,
  text: "",
  actions: local === "greeting" ? undefined : ["whatsapp", "mensaje"],
});

type View = "home" | "chat" | "form";
type FormMode = "mensaje" | "agendar";

interface Stored {
  messages: ChatMessage[];
  view: View;
}

const loadStored = (): Stored | null => {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Stored) : null;
  } catch {
    return null;
  }
};

const ACTION_ICONS: Record<AssistantAction, typeof Mail> = {
  whatsapp: MessageCircle,
  agendar: CalendarDays,
  mensaje: Mail,
  autodiagnostico: ClipboardCheck,
};

interface Props {
  texts: AssistantTexts;
  onClose: () => void;
}

const AssistantPanel = ({ texts, onClose }: Props) => {
  const { lang, t } = useI18n();
  const { cards } = texts;
  const stored = useRef(loadStored()).current;
  const [messages, setMessages] = useState<ChatMessage[]>(stored?.messages?.length ? stored.messages : [localMessage("greeting")]);
  const [view, setView] = useState<View>(stored?.view === "chat" ? "chat" : "home");
  const [formMode, setFormMode] = useState<FormMode>("mensaje");
  const [draft, setDraft] = useState("");
  const [pending, setPending] = useState(false);
  // Si la respuesta tarda, se avisa: el visitante sabe que no se colgó.
  const [slow, setSlow] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ messages, view: view === "form" ? "chat" : view }));
    } catch {
      /* Navegación privada o almacenamiento bloqueado: la conversación solo dura mientras el panel esté abierto. */
    }
  }, [messages, view]);

  useEffect(() => {
    setSlow(false);
    if (!pending) return;
    const timer = setTimeout(() => setSlow(true), 6000);
    return () => clearTimeout(timer);
  }, [pending]);

  useEffect(() => {
    if (view === "chat") listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, pending, slow, view]);

  useEffect(() => {
    if (view === "chat") inputRef.current?.focus();
    else panelRef.current?.focus();
  }, [view]);

  const lastUserText = [...messages].reverse().find((m) => m.role === "user")?.text ?? "";
  const whatsappLink = whatsappUrl(lastUserText ? fill(texts.whatsappQuestion, { question: lastUserText }) : texts.whatsappDefault);
  const textOf = (m: ChatMessage) => (m.local && texts[m.local]) || m.text;
  const suggestionsOf = (m?: ChatMessage) => (m?.local === "greeting" ? texts.greetingSuggestions : m?.suggestions) ?? [];

  const send = async (text: string) => {
    const clean = text.trim().slice(0, MAX_CHARS);
    if (!clean || pending) return;
    const next = [...messages, { role: "user" as const, text: clean }];
    setMessages(next);
    setDraft("");
    setView("chat");
    setPending(true);
    const result = await askAssistant(next, lang);
    setMessages((prev) => [...prev, result.ok ? result.message : localMessage(result.reason)]);
    setPending(false);
  };

  const openForm = (mode: FormMode) => {
    setFormMode(mode);
    setView("form");
  };

  const openAutodiagnostico = () => {
    onClose();
    window.location.hash = AUTODIAGNOSTICO_HASH;
  };

  const runAction = (action: AssistantAction) => {
    if (action === "autodiagnostico") openAutodiagnostico();
    else if (action === "mensaje" || action === "agendar") openForm(action);
  };

  const onInputKey = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      void send(draft);
    }
  };

  const lastMessage = messages[messages.length - 1];

  return (
    <div
      ref={panelRef}
      tabIndex={-1}
      role="dialog"
      aria-modal="false"
      aria-labelledby="assistant-title"
      // Las respuestas del asistente se pueden seleccionar y copiar (ver src/lib/contentProtection.ts).
      data-copiable=""
      // En pantallas grandes, el panel queda entre el menú del sitio (72 px) y el botón flotante.
      className="nova-panel-bg fixed inset-0 z-[110] flex flex-col overflow-hidden font-body text-navy-900 shadow-2xl outline-none sm:inset-auto sm:bottom-24 sm:right-6 sm:h-[min(640px,calc(100dvh-11rem))] sm:w-[390px] sm:rounded-3xl sm:border sm:border-[#7c3aed]/15"
    >
      {/* Encabezado */}
      {view === "home" ? (
        <header className="nova-header relative shrink-0 overflow-hidden px-6 pb-16 pt-6 text-white">
          {/* Destellos de fondo */}
          <Sparkles aria-hidden="true" className="pointer-events-none absolute right-24 top-20 h-4 w-4 text-[#f0abfc]/70" />
          <Sparkles aria-hidden="true" className="pointer-events-none absolute bottom-14 right-8 h-3 w-3 text-white/50" />
          <div className="relative flex items-start justify-between">
            <img src={logoImg} alt="DataSys Latam Group" width={120} height={37} className="h-9 w-auto object-contain" />
            <button type="button" onClick={onClose} aria-label={t.assistant.close} className="rounded-full p-1.5 text-white/80 hover:bg-white/10 hover:text-white">
              <X className="h-5 w-5" />
            </button>
          </div>
          <div className="relative mt-6 flex items-center gap-4">
            <NovaAvatar size={68} animated className="drop-shadow-[0_0_18px_rgba(217,70,239,0.55)]" />
            <h2 id="assistant-title" className="font-heading text-[1.55rem] font-bold leading-tight">
              {texts.homeTitle}
              <span className="mt-1 block text-base font-medium text-white/80">{texts.homeSubtitle}</span>
            </h2>
          </div>
        </header>
      ) : (
        <header className="nova-header flex shrink-0 items-center gap-3 px-4 py-3 text-white">
          <button
            type="button"
            onClick={() => setView(view === "form" ? "chat" : "home")}
            aria-label={texts.back}
            className="rounded-full p-1.5 text-white/85 hover:bg-white/10 hover:text-white"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <NovaAvatar size={38} />
          <div className="min-w-0 flex-1">
            <h2 id="assistant-title" className="truncate text-sm font-semibold">
              {view === "form" ? (formMode === "agendar" ? texts.scheduleTitle : texts.messageTitle) : "Nova"}
            </h2>
            <p className="flex items-center gap-1.5 text-xs text-white/75">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              {view === "form" ? texts.answeredByPerson : texts.online}
            </p>
          </div>
          <button type="button" onClick={onClose} aria-label={t.assistant.close} className="rounded-full p-1.5 text-white/85 hover:bg-white/10 hover:text-white">
            <X className="h-5 w-5" />
          </button>
        </header>
      )}

      {/* Contenido */}
      {view === "home" && (
        <div className="relative z-10 -mt-10 flex-1 space-y-3 overflow-y-auto px-5 pb-5">
          <HomeCard
            {...cards.ask}
            Icon={Send}
            onClick={() => setView("chat")}
            highlight
          />
          <HomeCard {...cards.selfAssessment} Icon={ClipboardCheck} onClick={openAutodiagnostico} />
          <HomeCard {...cards.whatsapp} Icon={MessageCircle} href={whatsappLink} />
          <HomeCard {...cards.schedule} Icon={CalendarDays} onClick={() => openForm("agendar")} />
          <HomeCard {...cards.blog} Icon={BookOpen} href={blogPath(lang)} internal onNavigate={onClose} />
          <div className="nova-glass flex items-center gap-3 rounded-2xl border border-[#7c3aed]/10 p-4">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50">
              <CheckCircle2 className="h-5 w-5 text-emerald-600" />
            </span>
            <div>
              <p className="text-sm font-semibold">{texts.available}</p>
              <p className="text-xs text-steel-500">{texts.availableText}</p>
            </div>
          </div>
        </div>
      )}

      {view === "chat" && (
        <>
          <div ref={listRef} className="flex-1 space-y-4 overflow-y-auto px-4 py-5" aria-live="polite">
            {messages.map((m, i) =>
              m.role === "user" ? (
                <div key={i} className="flex justify-end">
                  <p className="nova-gradient max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-br-md px-4 py-2.5 text-sm leading-relaxed text-white shadow-sm">{m.text}</p>
                </div>
              ) : (
                <div key={i} className="flex max-w-[95%] gap-2">
                  <NovaAvatar size={28} className="mt-1" />
                  <div className="flex min-w-0 flex-col gap-2">
                    <div className="nova-glass space-y-2 rounded-2xl rounded-tl-md border border-[#7c3aed]/10 px-4 py-3 text-sm leading-relaxed shadow-sm">
                      <RichText text={textOf(m)} labels={texts.links} onNavigate={onClose} />
                    </div>
                    {!!m.actions?.length && (
                      <div className="flex flex-wrap gap-2">
                        {m.actions.map((action) => {
                          const label = texts.actions[action];
                          const Icon = ACTION_ICONS[action];
                          const cls =
                            "nova-gradient inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:brightness-110";
                          return action === "whatsapp" ? (
                            <a key={action} href={whatsappLink} target="_blank" rel="noopener noreferrer" className={cls}>
                              <Icon className="h-3.5 w-3.5" /> {label}
                            </a>
                          ) : (
                            <button key={action} type="button" onClick={() => runAction(action)} className={cls}>
                              <Icon className="h-3.5 w-3.5" /> {label}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              ),
            )}
            {pending && (
              <div className="flex max-w-[95%] gap-2">
                <NovaAvatar size={28} animated className="mt-1" />
                <div className="nova-glass flex w-fit items-center gap-3 rounded-2xl rounded-tl-md border border-[#7c3aed]/10 px-4 py-3" aria-label={texts.typing}>
                  <span className="flex shrink-0 gap-1">
                    {[0, 1, 2].map((d) => (
                      <span key={d} className="h-2 w-2 animate-bounce rounded-full bg-[#a855f7]" style={{ animationDelay: `${d * 150}ms` }} />
                    ))}
                  </span>
                  {slow && <span className="text-xs text-steel-500">{texts.slow}</span>}
                </div>
              </div>
            )}
            {!pending && lastMessage?.role === "assistant" && suggestionsOf(lastMessage).length > 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {suggestionsOf(lastMessage).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => void send(s)}
                    className="rounded-full border border-[#7c3aed]/30 bg-white/80 px-3 py-1.5 text-xs font-medium text-[#6d28d9] transition hover:bg-[#7c3aed]/10"
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}
          </div>
          <form
            className="nova-glass shrink-0 border-t border-[#7c3aed]/10 px-3 pb-2 pt-3"
            onSubmit={(e) => {
              e.preventDefault();
              void send(draft);
            }}
          >
            <div className="flex items-end gap-2 rounded-2xl border border-[#7c3aed]/20 bg-white px-3 py-2 focus-within:border-[#7c3aed] focus-within:ring-2 focus-within:ring-[#7c3aed]/15">
              <label htmlFor="assistant-input" className="sr-only">
                {texts.inputLabel}
              </label>
              <textarea
                id="assistant-input"
                ref={inputRef}
                rows={1}
                value={draft}
                maxLength={MAX_CHARS}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={onInputKey}
                placeholder={texts.inputPlaceholder}
                className="max-h-28 min-h-[24px] flex-1 resize-none bg-transparent text-sm outline-none placeholder:text-steel-400"
              />
              <button
                type="submit"
                disabled={!draft.trim() || pending}
                aria-label={texts.send}
                className="nova-gradient flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-white transition hover:brightness-110 disabled:opacity-40"
              >
                <Send className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-1.5 px-1 text-[11px] leading-snug text-steel-500">
              {texts.disclaimer}
            </p>
          </form>
        </>
      )}

      {view === "form" && <ContactForm texts={texts} mode={formMode} messages={messages} whatsappLink={whatsappLink} />}

      {/* Pestañas */}
      {view !== "form" && (
        <nav className="nova-glass flex shrink-0 border-t border-[#7c3aed]/10" aria-label={texts.tabsLabel}>
          {(
            [
              ["home", texts.tabHome, Home],
              ["chat", texts.tabChat, MessagesSquare],
            ] as const
          ).map(([key, label, Icon]) => (
            <button
              key={key}
              type="button"
              onClick={() => setView(key)}
              aria-current={view === key ? "page" : undefined}
              className={`flex flex-1 flex-col items-center gap-1 py-2.5 text-xs font-medium transition ${view === key ? "text-[#6d28d9]" : "text-steel-400 hover:text-[#6d28d9]"}`}
            >
              <Icon className="h-5 w-5" />
              {label}
            </button>
          ))}
        </nav>
      )}
    </div>
  );
};

// ---------------------------------------------------------------------------

interface HomeCardProps {
  title: string;
  text: string;
  Icon: typeof Mail;
  onClick?: () => void;
  href?: string;
  internal?: boolean;
  onNavigate?: () => void;
  highlight?: boolean;
}

const HomeCard = ({ title, text, Icon, onClick, href, internal, onNavigate, highlight }: HomeCardProps) => {
  const cls = `nova-glass group flex w-full items-center gap-3 rounded-2xl border p-4 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${
    highlight ? "border-[#7c3aed]/35 shadow-[0_8px_24px_-12px_rgba(124,58,237,0.5)]" : "border-[#7c3aed]/10"
  }`;
  const body = (
    <>
      <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${highlight ? "nova-gradient text-white" : "bg-[#7c3aed]/10 text-[#6d28d9]"}`}>
        <Icon className="h-[18px] w-[18px]" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold text-navy-900">{title}</span>
        <span className="block text-xs text-steel-500">{text}</span>
      </span>
      <ChevronRight className="h-4 w-4 shrink-0 text-steel-400 transition group-hover:translate-x-0.5 group-hover:text-[#6d28d9]" />
    </>
  );
  if (href) {
    return internal ? (
      <a href={href} className={cls} onClick={onNavigate}>
        {body}
      </a>
    ) : (
      <a href={href} target="_blank" rel="noopener noreferrer" className={cls}>
        {body}
      </a>
    );
  }
  return (
    <button type="button" onClick={onClick} className={cls}>
      {body}
    </button>
  );
};

// ---------------------------------------------------------------------------

interface ContactFormProps {
  texts: AssistantTexts;
  mode: FormMode;
  messages: ChatMessage[];
  whatsappLink: string;
}

const ContactForm = ({ texts, mode, messages, whatsappLink }: ContactFormProps) => {
  const { lang, t } = useI18n();
  const { form } = texts;
  const schedule = mode === "agendar";
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState("");
  const [email, setEmail] = useState("");
  const conversation = transcriptText(messages);
  const lastQuestion = [...messages].reverse().find((m) => m.role === "user")?.text ?? "";
  const defaultMessage = schedule ? fill(form.scheduleDraft, { topic: lastQuestion }) : lastQuestion;

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    if (data.get("botcheck")) return;
    setStatus("sending");
    setError("");
    const result = await submitWeb3Forms({
      subject: schedule ? "Asistente web: solicitud de reunión" : "Asistente web: nuevo mensaje",
      from_name: "Nova, asistente de datasyslatam.com",
      name: String(data.get("name") ?? ""),
      email: String(data.get("email") ?? ""),
      phone: String(data.get("phone") ?? ""),
      company: String(data.get("company") ?? ""),
      message: String(data.get("message") ?? ""),
      conversacion: conversation || "(sin conversación con el asistente)",
    }, lang);
    if (result.ok) setStatus("sent");
    else {
      setStatus("idle");
      setError(t.errors.submit[result.reason]);
    }
  };

  if (status === "sent") {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-3 px-8 text-center">
        <CheckCircle2 className="h-12 w-12 text-emerald-500" />
        <p className="font-heading text-lg font-bold">{schedule ? form.sentSchedule : form.sentMessage}</p>
        <p className="text-sm text-steel-500">{fill(form.sentText, { email })}</p>
        <a href={whatsappLink} target="_blank" rel="noopener noreferrer" className="text-sm font-semibold text-[#6d28d9] underline underline-offset-2">
          {form.urgent}
        </a>
      </div>
    );
  }

  const field = "w-full rounded-lg border border-[#7c3aed]/20 bg-white px-3 py-2 text-sm outline-none focus:border-[#7c3aed] focus:ring-2 focus:ring-[#7c3aed]/15";
  return (
    <form onSubmit={submit} className="flex-1 space-y-3 overflow-y-auto px-5 py-5">
      <p className="text-sm text-steel-500">
        {schedule ? form.introSchedule : form.introMessage}
      </p>
      <input type="checkbox" name="botcheck" className="hidden" tabIndex={-1} autoComplete="off" />
      <label className="block text-xs font-semibold">
        {form.name}
        <input name="name" required autoComplete="name" className={`${field} mt-1`} />
      </label>
      <label className="block text-xs font-semibold">
        {form.email}
        <input name="email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className={`${field} mt-1`} />
      </label>
      <div className="grid grid-cols-2 gap-3">
        <label className="block text-xs font-semibold">
          {form.phone}
          <input name="phone" type="tel" autoComplete="tel" className={`${field} mt-1`} />
        </label>
        <label className="block text-xs font-semibold">
          {form.company}
          <input name="company" autoComplete="organization" className={`${field} mt-1`} />
        </label>
      </div>
      <label className="block text-xs font-semibold">
        {schedule ? form.scheduleMessage : form.message}
        <textarea name="message" required rows={4} maxLength={2000} defaultValue={defaultMessage} className={`${field} mt-1 resize-none`} />
      </label>
      {conversation && <p className="text-[11px] text-steel-500">{form.attachNote}</p>}
      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={status === "sending"}
        className="nova-gradient flex w-full items-center justify-center gap-2 rounded-full px-4 py-3 text-sm font-semibold text-white shadow-md transition hover:brightness-110 disabled:opacity-60"
      >
        {schedule ? <CalendarDays className="h-4 w-4" /> : <Mail className="h-4 w-4" />}
        {status === "sending" ? form.sending : schedule ? form.submitSchedule : form.submitMessage}
      </button>
    </form>
  );
};

export default AssistantPanel;
