// Política de publicación del blog (vigente desde el 2 de diciembre de 2026): un artículo cada 30 días, el día 2 de
// cada mes, con un autor por mes.
// - Enero a junio de 2027: Agustín Robledo y Fabián Florián intercalados (enero Agustín, febrero Fabián, marzo Agustín…).
// - Desde julio de 2027 entra Armando López: julio Armando, agosto Agustín, septiembre Fabián, y así sucesivamente.
// Cada autor escribe sobre su área (ver AUTHORS en generate.mjs): Agustín, analítica; Fabián, tecnología;
// Armando, gestión. Lo usan el asistente (generate.mjs) y el respaldo del horario del servidor (server/blog-schedule.mjs),
// por eso este módulo no tiene dependencias.

/** Día del mes en que se publica. */
export const PUBLISH_DAY = 2;
/** Primer mes con artículo según la política: enero de 2027. */
export const FIRST_MONTH = { year: 2027, month: 1 };
/** Desde este mes (julio de 2027) la rotación incluye a Armando López. */
export const THREE_AUTHORS_FROM = { year: 2027, month: 7 };

/** Áreas en orden de rotación: analitica = Agustín Robledo, tecnologia = Fabián Florián, gestion = Armando López. */
const TWO_AUTHORS = ["analitica", "tecnologia"];
const THREE_AUTHORS = ["gestion", "analitica", "tecnologia"];

const monthIndex = ({ year, month }) => year * 12 + (month - 1);

/** Área (y con ella el autor) del artículo de un mes, o null si ese mes no tiene artículo. */
export const areaForMonth = (year, month) => {
  const i = monthIndex({ year, month });
  if (i < monthIndex(FIRST_MONTH)) return null;
  if (i < monthIndex(THREE_AUTHORS_FROM)) return TWO_AUTHORS[(i - monthIndex(FIRST_MONTH)) % TWO_AUTHORS.length];
  return THREE_AUTHORS[(i - monthIndex(THREE_AUTHORS_FROM)) % THREE_AUTHORS.length];
};

/** Fecha en Colombia como { year, month, day, iso }. */
export const bogotaDate = (date = new Date()) => {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", { timeZone: "America/Bogota", year: "numeric", month: "2-digit", day: "2-digit" })
      .formatToParts(date)
      .map((p) => [p.type, p.value]),
  );
  return { year: Number(parts.year), month: Number(parts.month), day: Number(parts.day), iso: `${parts.year}-${parts.month}-${parts.day}` };
};

/** ¿Hoy (hora de Colombia) toca publicar? */
export const isPublicationDay = (date = new Date()) => {
  const { year, month, day } = bogotaDate(date);
  return day === PUBLISH_DAY && areaForMonth(year, month) !== null;
};

/**
 * Siguiente publicación a partir de la fecha dada (hora de Colombia): la de este mes si aún no pasó el día 2, si no la
 * del mes siguiente. Una ejecución manual en otra fecha prepara ese artículo.
 */
export const nextPublication = (date = new Date()) => {
  const today = bogotaDate(date);
  let { year, month } = today;
  if (today.day > PUBLISH_DAY) month += 1;
  for (;;) {
    if (month > 12) {
      year += 1;
      month = 1;
    }
    const area = areaForMonth(year, month);
    if (area) return { year, month, day: PUBLISH_DAY, area, iso: `${year}-${String(month).padStart(2, "0")}-0${PUBLISH_DAY}` };
    month += 1;
  }
};
