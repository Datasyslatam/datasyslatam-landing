/**
 * Protección de contenido (disuasiva): sin menú contextual, sin arrastrar imágenes, sin copiar texto y sin los atajos
 * comunes para ver el código o abrir las herramientas de desarrollo. No impide del todo obtener el contenido (el HTML y
 * las imágenes siempre llegan al navegador); solo frena al visitante casual. La selección se quita en index.css.
 *
 * Quedan libres los campos de formulario (escribir, pegar, corregir), el asistente y el correo y teléfono de contacto
 * (marcados con data-copiable), y el menú contextual de los enlaces (abrir en otra pestaña, copiar el enlace).
 */
const EDITABLE = "input, textarea, select, [contenteditable]:not([contenteditable='false'])";
const FREE = `${EDITABLE}, [data-copiable]`;

const elementOf = (node: EventTarget | Node | null): Element | null =>
  node instanceof Element ? node : node instanceof Node ? node.parentElement : null;

const inside = (node: EventTarget | Node | null, selector: string) => Boolean(elementOf(node)?.closest(selector));

/** Se puede copiar si se copia desde un campo, o si toda la selección está dentro de una zona libre. */
const copyAllowed = (event: ClipboardEvent) => {
  if (inside(event.target, EDITABLE)) return true;
  const selection = document.getSelection();
  return Boolean(selection && !selection.isCollapsed && inside(selection.anchorNode, FREE) && inside(selection.focusNode, FREE));
};

/** Ctrl+U (código fuente), Ctrl+S (guardar), F12 y Ctrl+Shift+I/J/C (herramientas); en Mac, Cmd y Cmd+Opción. */
const blockedShortcut = (event: KeyboardEvent) => {
  if (event.key === "F12") return true;
  const key = event.code.replace("Key", "").toLowerCase();
  // Ctrl+Alt equivale a AltGr en teclados en español: no se toca, para no estorbar al escribir @, #, etc.
  if (event.altKey && !event.metaKey) return false;
  if ((event.ctrlKey || event.metaKey) && !event.shiftKey && !event.altKey && (key === "u" || key === "s")) return true;
  const devtools = (event.ctrlKey && event.shiftKey) || (event.metaKey && event.altKey);
  return devtools && ["i", "j", "c"].includes(key);
};

export const protectContent = () => {
  document.addEventListener("contextmenu", (event) => {
    if (!inside(event.target, `${FREE}, a[href]`)) event.preventDefault();
  });
  document.addEventListener("dragstart", (event) => {
    if (!inside(event.target, EDITABLE)) event.preventDefault();
  });
  for (const type of ["copy", "cut"] as const) {
    document.addEventListener(type, (event) => {
      if (!copyAllowed(event)) event.preventDefault();
    });
  }
  document.addEventListener("keydown", (event) => {
    if (blockedShortcut(event)) event.preventDefault();
  });
};
