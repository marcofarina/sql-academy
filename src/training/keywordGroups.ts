/**
 * Parole chiave della sessione divise in gruppi, nell’ordine del libro:
 * lo studente sceglie che cosa allenare senza scorrere un elenco alfabetico.
 */

import type { Chapter, Exercise } from '../themes/contract.ts';

/** Un gruppo di parole chiave, con il capitolo del libro che le introduce. */
export interface KeywordGroup {
  title: string;
  /** Assente per le parole chiave che nessun gruppo prevede. */
  chapter?: Chapter;
  keywords: string[];
}

/** Parole chiave presenti in ogni esercizio: come filtro non scelgono niente. */
const IGNORED = new Set(['SELECT', 'FROM']);

const GROUPS: readonly KeywordGroup[] = [
  {
    title: 'Filtrare le righe',
    chapter: 'una-tabella',
    keywords: ['WHERE', 'AND', 'OR', 'LIKE', 'NOT LIKE', 'BETWEEN', 'IS NULL', 'IS NOT NULL'],
  },
  {
    title: 'Colonne e ordine',
    chapter: 'una-tabella',
    keywords: ['AS', 'DISTINCT', 'CASE', 'ORDER BY', 'DESC', 'LIMIT', 'OFFSET'],
  },
  {
    title: 'Funzioni',
    chapter: 'una-tabella',
    keywords: ['LENGTH', 'UPPER', 'SUBSTR', 'INSTR', '||', 'ABS', 'ROUND', 'COALESCE', 'STRFTIME', 'JULIANDAY'],
  },
  { title: 'Collegare tabelle', chapter: 'join', keywords: ['JOIN', 'LEFT JOIN'] },
  { title: 'Riassumere', chapter: 'aggregazioni', keywords: ['COUNT', 'SUM', 'AVG', 'MIN', 'MAX', 'GROUP BY', 'HAVING'] },
  {
    title: 'Sottoquery e insiemi',
    chapter: 'sottoquery-viste',
    keywords: ['IN', 'NOT IN', 'EXISTS', 'NOT EXISTS', 'WITH', 'UNION'],
  },
];

/**
 * I gruppi con le sole parole chiave usate dagli esercizi del tema, nell’ordine
 * dei gruppi. Le parole che nessun gruppo prevede finiscono in «Altre», in
 * ordine alfabetico; `SELECT` e `FROM` restano fuori.
 */
export function keywordGroups(exercises: Exercise[]): KeywordGroup[] {
  const used = new Set(exercises.flatMap((e) => e.keywords).filter((k) => !IGNORED.has(k)));
  const groups = GROUPS.map((g) => ({ ...g, keywords: g.keywords.filter((k) => used.has(k)) }));
  const known = new Set(GROUPS.flatMap((g) => g.keywords));
  const others = [...used].filter((k) => !known.has(k)).sort((a, b) => a.localeCompare(b));
  if (others.length > 0) groups.push({ title: 'Altre', keywords: others });
  return groups.filter((g) => g.keywords.length > 0);
}
