import { createRoot, hydrateRoot } from "react-dom/client";
import { loadPage } from "./loadPage.tsx";
import { withChunkReload } from "./lib/chunkReload.ts";
import { protectContent } from "./lib/contentProtection.ts";
import { restorePosition } from "./i18n/preference.ts";
import "./index.css";

const boot = async () => {
  protectContent();
  const container = document.getElementById("root")!;
  // Si el JavaScript de la página ya no existe (HTML guardado de una versión anterior), se recarga una vez.
  const { app, route, found } = await withChunkReload(() => loadPage(window.location.pathname))();
  document.documentElement.lang = route.lang; // 404.html es el mismo para todos los idiomas

  // Cada página publicada trae su HTML ya renderizado (ver scripts/prerender.mjs): se hidrata.
  // Las rutas inexistentes reciben 404.html, en español: se descarta y se renderiza el 404 en el idioma de la ruta.
  if (found && container.hasChildNodes()) {
    hydrateRoot(container, app);
    restorePosition();
  } else {
    container.replaceChildren();
    createRoot(container).render(app);
  }
};

void boot();
