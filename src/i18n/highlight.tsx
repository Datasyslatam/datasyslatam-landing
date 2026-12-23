import { Fragment, type ReactNode } from "react";

/** Resalta partes de un texto traducible: __así__ con `accent` y **así** con `strong`. Cada idioma decide qué palabras resalta. */
export const highlight = (text: string, accent: string, strong = accent): ReactNode[] =>
  text
    .split(/(__.+?__|\*\*.+?\*\*)/)
    .filter(Boolean)
    .map((part, i) => {
      const mark = /^(__|\*\*)(.+)\1$/.exec(part);
      return mark ? (
        <span key={i} className={mark[1] === "__" ? accent : strong}>
          {mark[2]}
        </span>
      ) : (
        <Fragment key={i}>{part}</Fragment>
      );
    });
