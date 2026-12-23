import { useEffect } from "react";
import { useI18n } from "@/i18n/context";
import { homePath } from "@/i18n/paths";

const NotFound = () => {
  const { lang, t } = useI18n();
  // El servidor responde index.html para cualquier ruta; evita que los buscadores indexen el 404.
  useEffect(() => {
    document.title = t.notFound.documentTitle;
    const robots = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
    const previous = robots?.content;
    if (robots) robots.content = "noindex";
    return () => {
      if (robots && previous) robots.content = previous;
    };
  }, [t]);

  return (
    <main className="min-h-screen flex items-center justify-center bg-background">
      <div className="text-center space-y-4">
        <h1 className="text-6xl font-bold gradient-text">404</h1>
        <p className="text-muted-foreground text-lg">{t.notFound.title}</p>
        <a href={homePath(lang)} className="inline-block gradient-bg text-primary-foreground px-6 py-3 rounded-lg font-medium hover:opacity-90 transition-opacity">
          {t.notFound.back}
        </a>
      </div>
    </main>
  );
};

export default NotFound;
