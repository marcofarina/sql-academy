import { CHAPTERS, DIFFICULTIES, type Chapter, type Difficulty, type Exercise } from '../themes/contract.ts';
import { cleanTitle, decodeConsegna, encodeConsegna } from '../consegna/consegna.ts';
import { isKey } from './signature.ts';

export const VERIFICA_MAX = 30;
export type Scope = { type: 'capitolo'; chapters: Chapter[] } | { type: 'parola-chiave'; keywords: string[] };
/**
 * `signed` vale per le prove firmate, con il codice di versione 2. `resume` permette allo studente di
 * riprendere una volta la prova dopo la consegna; nel codice è una `r` dopo la lettera dell’esito.
 */
export type Verifica = { minutes: number; hints: 'n' | 'p' | 't'; feedback: 's' | 'f' | 't'; threshold: number; signed?: true; resume?: true } &
  ({ mode: 'f'; ids: string[] } | { mode: 'e'; counts: Record<Difficulty, number>; scope: Scope });

export function eligible(exercises: readonly Exercise[], scope: Scope): Exercise[] {
  return exercises.filter(e => scope.type === 'capitolo' ? scope.chapters.includes(e.chapter) : e.keywords.some(k => scope.keywords.includes(k)));
}
export function availability(exercises: readonly Exercise[], scope: Scope): Record<Difficulty, number> {
  const pool = eligible(exercises, scope);
  return Object.fromEntries(DIFFICULTIES.map(d => [d, pool.filter(e => e.difficulty === d).length])) as Record<Difficulty, number>;
}
export function enough(exercises: readonly Exercise[], config: Extract<Verifica, { mode: 'e' }>): boolean {
  const available = availability(exercises, config.scope);
  return DIFFICULTIES.every(d => config.counts[d] <= available[d]);
}
const number = (s: string, min: number, max: number) => /^(0|[1-9]\d*)$/.test(s) && Number(s) >= min && Number(s) <= max;
const keywordToken = (k: string) => k.toLowerCase().replaceAll(' ', '_');
export function encodeVerifica(config: Verifica): string {
  const head = [config.signed ? '2' : '1', config.mode, config.minutes, config.hints, `${config.feedback}${config.resume ? 'r' : ''}`, config.threshold];
  if (config.mode === 'f') return [...head, ...encodeConsegna(config.ids).split('.').slice(1)].join('.');
  const scope = config.scope.type === 'capitolo'
    ? `c${config.scope.chapters.map(c => CHAPTERS.indexOf(c) + 6).join('')}`
    : `k${config.scope.keywords.map(keywordToken).join(',')}`;
  return [...head, DIFFICULTIES.map(d => config.counts[d]).join('-'), scope].join('.');
}
export function decodeVerifica(code: string): Verifica | undefined {
  if (code.length > 600 || code.includes('~')) return;
  const parts = code.replace(/\.$/, '').split('.');
  const [version, mode, minutes, hints, feedback, threshold, ...content] = parts;
  if ((version !== '1' && version !== '2') || !number(minutes ?? '', 0, 240) || !['n', 'p', 't'].includes(hints) || !/^[sft]r?$/.test(feedback ?? '') || !number(threshold ?? '', 1, 100)) return;
  const base = {
    minutes: Number(minutes), hints: hints as 'n' | 'p' | 't', feedback: feedback[0] as Verifica['feedback'], threshold: Number(threshold),
    ...(version === '2' ? { signed: true as const } : {}),
    ...(feedback.endsWith('r') ? { resume: true as const } : {}),
  };
  if (mode === 'f') {
    const ids = decodeConsegna(`1.${content.join('.')}`);
    if (!ids || ids.length !== content.length) return;
    return { ...base, mode, ids };
  }
  if (mode !== 'e' || content.length !== 2) return;
  const counts = content[0].split('-');
  if (counts.length !== 3 || counts.some(n => !number(n, 0, 30)) || counts.reduce((a, n) => a + Number(n), 0) < 1 || counts.reduce((a, n) => a + Number(n), 0) > 30) return;
  const field = content[1];
  let scope: Scope;
  if (/^c[6-9]+$/.test(field)) {
    const chapters = [...field.slice(1)].map(n => CHAPTERS[Number(n) - 6]);
    if (chapters.some((c, i) => i > 0 && CHAPTERS.indexOf(c) <= CHAPTERS.indexOf(chapters[i - 1]))) return;
    scope = { type: 'capitolo', chapters };
  } else if (field.startsWith('k')) {
    const tokens = field.slice(1).split(',');
    if (tokens.some(k => !/^[a-z0-9_]+$/.test(k) || k === 'select' || k === 'from') || new Set(tokens).size !== tokens.length) return;
    scope = { type: 'parola-chiave', keywords: tokens.map(k => k.replaceAll('_', ' ').toUpperCase()) };
  } else return;
  return { ...base, mode, counts: { facile: Number(counts[0]), medio: Number(counts[1]), difficile: Number(counts[2]) }, scope };
}
/**
 * Separa il codice dell’indirizzo nel codice della prova e nella chiave della firma.
 * Una prova firmata (versione 2) senza chiave valida, o una chiave su una prova di versione 1, è illeggibile.
 */
export function splitVerificaLink(code: string): { codice: string; chiave: string | null } | undefined {
  const [codice, chiave, ...rest] = code.split('~');
  const config = decodeVerifica(codice);
  if (!config || rest.length) return;
  if (chiave === undefined) return config.signed ? undefined : { codice, chiave: null };
  return config.signed && isKey(chiave) ? { codice, chiave } : undefined;
}
export function readVerifica(code: string, title: string | undefined, exercises: readonly Exercise[]) {
  const config = decodeVerifica(code);
  if (!config) return { ok: false as const, reason: 'illeggibile' as const };
  const clean = cleanTitle(title);
  if (config.mode === 'f') {
    const ids = config.ids.filter(id => exercises.some(e => e.id === id));
    if (!ids.length) return { ok: false as const, reason: 'vuota' as const };
    return { ok: true as const, config: { ...config, ids }, missing: config.ids.length - ids.length, title: clean };
  }
  return { ok: true as const, config, missing: 0, title: clean };
}
