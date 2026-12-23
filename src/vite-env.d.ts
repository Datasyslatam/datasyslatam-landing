/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_WEB3FORMS_ACCESS_KEY?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

// Generado por vite-plugin-blog.ts a partir de content/blog/*.md y sus traducciones en content/blog/<idioma>/*.md
declare module "virtual:blog-posts" {
  import type { BlogPost, BlogPostMeta } from "@/blog/types";
  import type { Lang } from "@/i18n/config";
  import type { PostTranslations } from "@/i18n/paths";
  /** Fecha del build (AAAA-MM-DD): igual en el servidor y en el navegador, para marcar artículos "Nuevo". */
  export const buildDate: string;
  /** Artículos publicados en un idioma, del más reciente al más antiguo. */
  export const loadPosts: (lang: Lang) => Promise<BlogPostMeta[]>;
  export const loadPost: (lang: Lang, slug: string) => Promise<BlogPost | null>;
  /** Slug de cada artículo en cada idioma, según su slug en español. */
  export const loadTranslations: () => Promise<PostTranslations>;
}
