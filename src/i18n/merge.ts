type Json = string | number | boolean | null | undefined | Json[] | { [key: string]: Json };

const isObject = (value: Json): value is { [key: string]: Json } => typeof value === "object" && value !== null && !Array.isArray(value);

/**
 * Une la estructura de un contenido (igual en todos los idiomas) con sus textos en un idioma: los objetos se combinan
 * y las listas se emparejan por posición. scripts/check-i18n.mjs comprueba en el build que todos los idiomas tengan la
 * misma forma; aquí se comprueba que los textos y la estructura tengan la misma cantidad de elementos.
 */
export const mergeContent = (structure: Json, texts: Json, at = "contenido"): Json => {
  if (texts === undefined) return structure;
  if (structure === undefined) return texts;
  if (Array.isArray(structure) && Array.isArray(texts)) {
    if (structure.length !== texts.length) throw new Error(`${at}: hay ${structure.length} elementos en la estructura y ${texts.length} en los textos`);
    return structure.map((item, i) => mergeContent(item, texts[i], `${at}[${i}]`));
  }
  if (isObject(structure) && isObject(texts)) {
    const out = { ...structure };
    for (const [key, value] of Object.entries(texts)) out[key] = mergeContent(structure[key], value, `${at}.${key}`);
    return out;
  }
  return texts;
};
