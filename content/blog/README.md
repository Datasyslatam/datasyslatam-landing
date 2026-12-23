# Artículos del blog

Cada archivo `.md` es un artículo (frontmatter YAML + Markdown). Los crea el asistente
`scripts/blog-agent/generate.mjs` y se publican al fusionar su PR. La portada va en
`public/blog/<slug>.jpg`.

La versión en inglés de cada artículo va en `en/`, con el mismo nombre de archivo (ver `docs/idiomas.md`). El asistente la incluye en el mismo PR.
