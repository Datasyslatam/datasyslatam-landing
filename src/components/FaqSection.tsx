import { ChevronDown } from "lucide-react";
import { useI18n } from "@/i18n/context";

// Respuestas basadas solo en información publicada en el sitio (faq.items en sitio.json). Se muestran como acordeón
// nativo (el texto está en el HTML aunque esté cerrado) y se publican como FAQPage para
// que Google y los asistentes de IA puedan citarlas.
const faqJsonLd = (faqs: { q: string; a: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map(({ q, a }) => ({
    "@type": "Question",
    name: q,
    acceptedAnswer: { "@type": "Answer", text: a },
  })),
});

const FaqSection = () => {
  const { faq, common } = useI18n().t;
  return (
    <section id="preguntas-frecuentes" aria-labelledby="faq-title" className="bg-white py-16 md:py-20">
      <div className="container mx-auto px-4 max-w-4xl">
        <div className="mb-8 text-center">
          <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-blue-600">{common.faq}</p>
          <h2 id="faq-title" className="text-2xl font-bold text-navy-900 md:text-3xl">
            {faq.title}
          </h2>
        </div>
        <div className="divide-y divide-gray-200 rounded-2xl border border-gray-200 bg-white shadow-sm">
          {faq.items.map(({ q, a }) => (
            <details key={q} className="group px-5 py-4 sm:px-6 [&_summary::-webkit-details-marker]:hidden">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-left font-semibold text-[#0b2a5e]">
                <h3 className="text-base">{q}</h3>
                <ChevronDown aria-hidden="true" className="h-5 w-5 shrink-0 text-blue-600 transition-transform duration-200 group-open:rotate-180" />
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-[#0b2a5e]/80">{a}</p>
            </details>
          ))}
        </div>
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd(faq.items)) }} />
    </section>
  );
};

export default FaqSection;
