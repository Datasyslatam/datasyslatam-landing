import type { ReactNode } from "react";
import { LazyMotion, MotionConfig, domAnimation } from "framer-motion";
import { I18nProvider, type I18n } from "./i18n/context";

/**
 * Envoltura común de todas las páginas (la página y su idioma los elige loadPage.tsx).
 * Las animaciones usan los componentes livianos `m` de framer-motion con solo las funciones que el sitio necesita
 * (domAnimation): `strict` avisa si alguien vuelve a usar `motion`, que cargaría la librería completa.
 */
const App = ({ i18n, children }: { i18n: I18n; children: ReactNode }) => (
  <I18nProvider value={i18n}>
    <MotionConfig reducedMotion="user">
      <LazyMotion features={domAnimation} strict>
        {children}
      </LazyMotion>
    </MotionConfig>
  </I18nProvider>
);

export default App;
