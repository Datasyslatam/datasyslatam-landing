// Autodiagnóstico ISO 9001:2015: lista de chequeo de 41 requisitos (capítulos 4 a 10) con respuesta única por requisito.
// Cumplimiento = (Completo × 1 + Parcial × 0,5) / requisitos que aplican; «No aplica» no cuenta en el cálculo.
// Es una herramienta orientativa de la etapa PLANEAR del ciclo PHVA: no reemplaza una auditoría.
// Aquí está la estructura; los textos de cada idioma, en el mismo orden, están en autodiagnostico.json.
import type { DiagnosisTexts } from "@/i18n/texts";

export { AUTODIAGNOSTICO_HASH } from "./hash";

export type Answer = "completo" | "parcial" | "ninguno" | "na";

const ANSWERS: Answer[] = ["completo", "parcial", "ninguno", "na"];

const POINTS: Record<Exclude<Answer, "na">, number> = { completo: 1, parcial: 0.5, ninguno: 0 };

/** Numerales de la norma por capítulo; algunos requisitos agrupan varios (p. ej. «8.2.2–8.2.4»). */
const CHAPTERS = [
  { number: 4, clauses: ["4.1", "4.2", "4.3", "4.4", "4.4.2"] },
  { number: 5, clauses: ["5.1.1", "5.1.2", "5.2.1", "5.2.2", "5.3"] },
  { number: 6, clauses: ["6.1.1", "6.1.2", "6.2.1", "6.2.2", "6.3"] },
  { number: 7, clauses: ["7.1.1–7.1.4", "7.1.5", "7.1.6", "7.2", "7.3", "7.4", "7.5"] },
  { number: 8, clauses: ["8.1", "8.2.1", "8.2.2–8.2.4", "8.3", "8.4", "8.4.3", "8.5.1", "8.5.2–8.5.4", "8.5.5–8.5.6", "8.6", "8.7"] },
  { number: 9, clauses: ["9.1.1", "9.1.2", "9.1.3", "9.2", "9.3"] },
  { number: 10, clauses: ["10.1", "10.2", "10.3"] },
];

/** Porcentajes de cumplimiento de cada nivel de madurez. */
const LEVELS = [
  { min: 0, max: 25 },
  { min: 26, max: 50 },
  { min: 51, max: 75 },
  { min: 76, max: 90 },
  { min: 91, max: 100 },
];

export interface Chapter {
  number: number;
  name: string;
  short: string;
}

export interface Requirement {
  clause: string;
  text: string;
  /** Acción recomendada cuando la respuesta es Parcial o Ninguno. */
  action: string;
  chapter: Chapter;
}

export interface Level {
  name: string;
  min: number;
  max: number;
  description: string;
}

/** El cuestionario con sus textos en un idioma. */
export interface Diagnosis {
  answers: { value: Answer; label: string; hint: string }[];
  chapters: Chapter[];
  /** Todos los requisitos en el orden de la norma. */
  requirements: Requirement[];
  levels: Level[];
}

export const buildDiagnosis = (texts: DiagnosisTexts): Diagnosis => {
  const chapters = CHAPTERS.map(({ number }, i) => ({ number, name: texts.chapters[i].name, short: texts.chapters[i].short }));
  return {
    answers: ANSWERS.map((value, i) => ({ value, ...texts.answers[i] })),
    chapters,
    requirements: CHAPTERS.flatMap(({ clauses }, i) =>
      clauses.map((clause, j) => ({ clause, ...texts.chapters[i].requirements[j], chapter: chapters[i] })),
    ),
    levels: LEVELS.map((range, i) => ({ ...range, ...texts.levels[i] })),
  };
};

export interface ChapterScore {
  chapter: Chapter;
  /** null cuando ningún requisito del capítulo aplica. */
  percent: number | null;
}

export interface ActionItem {
  clause: string;
  text: string;
  answer: "ninguno" | "parcial";
  action: string;
  priority: "alta" | "media";
}

export interface DiagnosisResult {
  percent: number;
  /** Requisitos que no se marcaron «No aplica»; con 0 no hay cumplimiento que calcular. */
  applicable: number;
  level: Level;
  counts: Record<Answer, number>;
  chapters: ChapterScore[];
  /** Los dos capítulos con mayor y con menor cumplimiento (solo capítulos que aplican). */
  strongest: ChapterScore[];
  weakest: ChapterScore[];
  /** Requisitos en Ninguno (prioridad alta) y luego en Parcial (prioridad media), en el orden de la norma. */
  plan: ActionItem[];
}

const ratio = (answers: Answer[]) => {
  const scored = answers.filter((a): a is Exclude<Answer, "na"> => a !== "na");
  return scored.length ? scored.reduce((sum, a) => sum + POINTS[a], 0) / scored.length : null;
};

/** `answers` sigue el orden de `requirements`. */
export const computeResult = ({ chapters: all, requirements, levels }: Diagnosis, answers: Answer[]): DiagnosisResult => {
  const percent = Math.round((ratio(answers) ?? 0) * 100);

  const counts: Record<Answer, number> = { completo: 0, parcial: 0, ninguno: 0, na: 0 };
  answers.forEach((a) => counts[a]++);

  const chapters = all.map((chapter) => {
    const own = requirements.flatMap((req, i) => (req.chapter === chapter ? [answers[i]] : []));
    const r = ratio(own);
    return { chapter, percent: r === null ? null : Math.round(r * 100) };
  });
  const ranked = chapters.filter((c) => c.percent !== null).sort((a, b) => b.percent! - a.percent! || a.chapter.number - b.chapter.number);
  const weakest = [...ranked].sort((a, b) => a.percent! - b.percent! || a.chapter.number - b.chapter.number);

  const plan = (["ninguno", "parcial"] as const).flatMap((answer) =>
    requirements.flatMap((req, i) =>
      answers[i] === answer
        ? [{ clause: req.clause, text: req.text, answer, action: req.action, priority: answer === "ninguno" ? ("alta" as const) : ("media" as const) }]
        : [],
    ),
  );

  return {
    percent,
    applicable: answers.length - counts.na,
    level: levels.find((l) => percent <= l.max) ?? levels[levels.length - 1],
    counts,
    chapters,
    strongest: ranked.slice(0, 2),
    weakest: weakest.slice(0, 2),
    plan,
  };
};
