// Idioma preferido: si el visitante eligió otro idioma en el selector (src/i18n/preference.ts), las páginas del idioma
// predeterminado lo llevan a su versión equivalente antes de mostrarse. Lee las direcciones de las etiquetas hreflang,
// así que va después de ellas en el <head>. Los buscadores no tienen preferencia guardada: ven cada versión tal cual.
(function () {
  try {
    var preferred = localStorage.getItem("datasys-idioma");
    var link = function (lang) {
      return document.querySelector('link[rel="alternate"][hreflang="' + lang + '"]');
    };
    var here = document.querySelector('link[rel="canonical"]');
    var fallback = link("x-default");
    if (!preferred || !/^[a-z-]+$/i.test(preferred) || !here || !fallback || here.href !== fallback.href) return;
    var target = link(preferred);
    if (target && target.href !== here.href) location.replace(new URL(target.href).pathname + location.search + location.hash);
  } catch (error) {
    /* sin almacenamiento: se queda en el idioma de la dirección */
  }
})();
