import { Fragment, type ReactNode } from "react";
import type { Lang } from "@/i18n/config";
import { useI18n } from "@/i18n/context";
import { blogPath, localizeHref } from "@/i18n/paths";
import type { AssistantTexts } from "@/i18n/texts";

// Markdown mínimo de las respuestas del asistente (**negrita**, listas "- " y [enlaces](/ruta)), convertido a
// elementos de React: nunca se inserta HTML, así una respuesta no puede inyectar código en la página.
// Solo se enlazan rutas del propio sitio y WhatsApp; cualquier otro enlace queda como texto.
const SAFE_LINK = /^(\/(?!\/)|https:\/\/(www\.)?datasyslatam\.com\/|https:\/\/wa\.me\/)/;

const INLINE = /\*\*([^*]+)\*\*|\[([^\]]+)\]\(([^)\s]+)\)/g;

// Si el modelo usa la ruta como texto del enlace ("[/#servicios](/#servicios)"), se muestra un nombre legible.
const LINK_LABELS: Record<string, keyof AssistantTexts["links"]> = {
  "/#servicios": "services",
  "/#consultoria": "consulting",
  "/#contacto": "contact",
  "/#autodiagnostico": "selfAssessment",
  "/blog": "blog",
};

interface LinkContext {
  lang: Lang;
  labels: AssistantTexts["links"];
  onNavigate: () => void;
}

const linkLabel = (text: string, href: string, { lang, labels }: LinkContext) => {
  if (!/^(\/|https?:\/\/)/.test(text.trim())) return text;
  const path = href.replace(/^https:\/\/(www\.)?datasyslatam\.com/, "");
  const known = Object.keys(LINK_LABELS).find((key) => localizeHref(key, lang) === path);
  if (known) return labels[LINK_LABELS[known]];
  if (path.startsWith(`${blogPath(lang)}/`)) return labels.article;
  if (href.startsWith("https://wa.me/")) return "WhatsApp";
  return labels.other;
};

const renderInline = (text: string, context: LinkContext): ReactNode[] => {
  const out: ReactNode[] = [];
  let last = 0;
  for (const m of text.matchAll(INLINE)) {
    if (m.index > last) out.push(text.slice(last, m.index));
    if (m[1]) out.push(<strong key={m.index}>{m[1]}</strong>);
    else if (SAFE_LINK.test(m[3])) {
      const href = localizeHref(m[3], context.lang);
      const external = m[3].startsWith("https://wa.me/");
      out.push(
        <a
          key={m.index}
          href={href}
          className="font-medium text-[#6d28d9] underline underline-offset-2 hover:text-[#a21caf]"
          {...(external ? { target: "_blank", rel: "noopener noreferrer" } : { onClick: context.onNavigate })}
        >
          {linkLabel(m[2], href, context)}
        </a>,
      );
    } else out.push(m[2]);
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
};

const RichText = ({ text, labels, onNavigate }: { text: string; labels: AssistantTexts["links"]; onNavigate: () => void }) => {
  const { lang } = useI18n();
  const context: LinkContext = { lang, labels, onNavigate };
  const blocks: ReactNode[] = [];
  let list: string[] = [];
  const flushList = () => {
    if (!list.length) return;
    blocks.push(
      <ul key={`ul${blocks.length}`} className="ml-4 list-disc space-y-1">
        {list.map((item, i) => (
          <li key={i}>{renderInline(item, context)}</li>
        ))}
      </ul>,
    );
    list = [];
  };
  for (const line of text.split("\n")) {
    const item = /^\s*(?:[-*•]|\d+[.)])\s+(.*)$/.exec(line);
    if (item) list.push(item[1]);
    else {
      flushList();
      if (line.trim()) blocks.push(<p key={`p${blocks.length}`}>{renderInline(line, context)}</p>);
    }
  }
  flushList();
  return <Fragment>{blocks}</Fragment>;
};

export default RichText;
