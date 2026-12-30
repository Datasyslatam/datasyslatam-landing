# Idiomas del sitio (español e inglés)

El español es el idioma predeterminado y conserva sus direcciones de siempre. El inglés vive bajo `/en`. Las traducciones están escritas en el repositorio y el sitio no usa ningún servicio de traducción automática. La única excepción es el artículo mensual del blog: Gemini redacta también su versión en inglés, que se revisa en el PR antes de publicarse.

## Cómo funciona

- **La dirección manda.** Cada página existe en HTML en los dos idiomas (`/servicios/gobernanza-ti` y `/en/services/it-governance`). La tabla de equivalencias está en `src/i18n/paths.ts`. Las anclas (`#contacto`, `#servicios`…) son iguales en todos los idiomas.
- **Selector ES | EN** (`src/components/LanguageSwitcher.tsx`): son enlaces reales a la página equivalente. Al pulsarlos se guarda la preferencia en el navegador (`localStorage`, clave `datasys-idioma`) y se conserva la sección en la que estaba el visitante.
- **Al volver**: `public/idioma.js` se ejecuta antes de mostrar la página y lleva a quien eligió inglés de la versión en español a su equivalente. Quien abre directamente un enlace `/en/...` ve inglés sin que cambie su preferencia.
- **Buscadores**: cada página lleva su `lang`, título, descripción, `canonical` y etiquetas `hreflang` (`es`, `en` y `x-default` → español). `sitemap.xml` incluye las dos versiones y cada idioma tiene su RSS y su `llms.txt`.
- **Formularios**: los correos llegan igual que antes. Si el visitante escribe desde la versión en inglés, el asunto termina en `[EN]` y se añade el campo `idioma`.
- **Asistente**: responde en el idioma de la página, con una base de conocimiento por idioma (`dist-server/knowledge.md` y `knowledge.en.md`).

## Cambiar un texto

Los textos están en `src/locales/<idioma>/`. Cambie siempre el archivo de **los dos** idiomas.

| Archivo | Contenido |
|---|---|
| `sitio.json` | Menú, inicio, formulario y sus mensajes, blog, pie de página y textos legales |
| `seo.json` | Títulos y descripciones para buscadores, `llms.txt` y base de conocimiento |
| `asistente.json` | Panel del asistente |
| `autodiagnostico.json` | Preguntas, resultados e informe del autodiagnóstico |
| `paginas/<página>.json` | Cada página de servicio o producto. Su estructura (iconos, imágenes, enlaces) está en `src/landing/paginas/<página>.ts` y se une con los textos **por posición**: si agrega un elemento a una lista, agréguelo en los tres archivos |
| `organizacion.json` (solo en) | Traducción de los datos de la empresa para buscadores; los textos en español están en `index.html` |

Reglas de escritura dentro de los JSON: `{nombre}` es un dato que se completa solo (no lo traduzca), `__texto__` y `**texto**` resaltan, y `"@precio"` inserta la respuesta común sobre precios.

Después de editar:

```bash
npm run check:i18n   # avisa si falta un texto, sobra uno o quedó sin traducir
npm run build        # hace la misma comprobación y falla si los idiomas no coinciden
```

La foto de la primera diapositiva lleva rótulos dentro de la imagen, así que hay una por idioma (`src/components/heroPhoto.ts`).

## Artículos del blog

- La versión en inglés va en `content/blog/en/`, con **el mismo nombre de archivo** que la de español.
- Su cabecera solo necesita `title`, `slug` (en inglés), `description`, `keywords`, `imageAlt` y `faq`. La fecha, el autor, la categoría, la portada y las fuentes se toman del artículo en español.
- El apartado final debe titularse exactamente `## In summary`, y los enlaces internos deben apuntar a `/en/...`.
- **Un artículo sin traducir no rompe nada**: aparece solo en `/blog`, sin `hreflang`, y el selector lleva a `/en/blog`.
- **El asistente mensual escribe los dos idiomas** en el mismo PR (`scripts/blog-agent/translate.mjs`): traduce el artículo en español ya verificado y comprueba, sin IA, que el inglés conserve cifras, años, normas, enlaces, secciones y preguntas. Si algo no coincide, pide una corrección; lo que siga distinto aparece en el PR en "Versión en inglés" para revisarlo a mano. Un enlace que no esté en el español se convierte en texto.
- Si la traducción falla, el PR lo avisa y trae el artículo solo en español. Si corrige el texto en español durante la revisión, corrija también el inglés.

## Agregar una página de servicio

1. Estructura en `src/landing/paginas/<página>.ts` y textos en `src/locales/<idioma>/paginas/<página>.json`, uno por idioma.
2. Su ruta en cada idioma, en `LANDING_ROUTES` (`src/i18n/paths.ts`).
3. Su entrada en el `hasOfferCatalog` de `index.html` y su traducción en `src/locales/en/organizacion.json`.

Si es un **producto**, en lugar del paso 3 agréguelo a `PRODUCT_IDS` (`src/i18n/paths.ts`), a la sección de productos del inicio (`src/components/ProductosSection.tsx`) y a `footer.links` y `products` de `sitio.json`, en los dos idiomas.

## Agregar un idioma (ejemplo: portugués, `pt`)

1. `src/i18n/config.ts`: una entrada en `LANGUAGES` (`label`, `name`, `locale`, `ogLocale` y `prefix: "/pt"`). TypeScript señalará lo que falte.
2. `src/i18n/paths.ts`: la ruta `pt` de cada página.
3. `src/locales/pt/`: copie la carpeta `en` completa y traduzca sus archivos.
4. `src/components/heroPhoto.ts`: la foto del inicio (puede reutilizar una existente).
5. `server/chat.mjs`: una entrada en `LANGUAGES` con las instrucciones del asistente.
6. `index.html`: agregue el idioma en `inLanguage`.
7. Artículos traducidos, si los hay, en `content/blog/pt/`.
8. `npm run build`. El selector, el sitemap, `hreflang` y los RSS lo incluyen sin más cambios.

## Textos legales

La autorización de datos en inglés es una **traducción de cortesía**: el formulario indica que rige la ley colombiana (Ley 1581 de 2012) y que prevalece la versión en español. Si cambia el texto legal, actualice los dos idiomas y hágalo revisar.

## Archivos de la versión bilingüe

**Creados**

- `src/i18n/`: `config.ts` (idiomas), `paths.ts` (rutas), `texts.ts` (carga de textos), `context.tsx`, `preference.ts` (preferencia y posición), `merge.ts` y `highlight.tsx`.
- `src/locales/es/` y `src/locales/en/`: todos los textos.
- `content/blog/en/`: los 14 artículos en inglés.
- `src/components/LanguageSwitcher.tsx`, `src/components/heroPhoto.ts` y las fotos `src/assets/hero-procesos-datasys-en.webp` y `-movil-en.webp`.
- `public/idioma.js`, `scripts/check-i18n.mjs` y este documento.

**Modificados**

- Secciones del inicio, menú, pie de página, asistente, autodiagnóstico y tarjetas del blog (`src/components/`): leen los textos de los JSON.
- `src/pages/`, `src/landing/`, `src/blog/`, `src/routes.ts`, `src/loadPage.tsx`, `src/App.tsx`, `src/main.tsx`, `src/entry-server.tsx` y `src/lib/web3forms.ts`: rutas, metadatos y envíos por idioma.
- `scripts/prerender.mjs`, `vite-plugin-blog.ts`, `index.html` y `server/chat.mjs`: HTML, sitemap, RSS, `llms.txt` y asistente por idioma.
- `package.json`, `tsconfig.app.json`, `tsconfig.node.json`, `src/vite-env.d.ts`, `README.md` y `content/blog/README.md`.
