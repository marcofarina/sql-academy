/** Identità del link ed estrazione riproducibile degli esercizi della verifica. */
import { cleanTitle } from '../consegna/consegna.ts';
import { DIFFICULTIES, THEME_ID_PATTERN, type Exercise } from '../themes/contract.ts';
import { sortExercises } from '../training/exercises.ts';
import { shuffle } from '../training/session.ts';
import { decodeVerifica, eligible, encodeVerifica, type Verifica } from './link.ts';

export interface Exam {
  tema: string;
  codice: string;
  titolo: string;
  impronta: string;
  config: Verifica;
  /** Metadati del mondo del docente da includere nel file della prova. */
  mondo?: { impronta: string; titolo: string };
  /** Chiave della firma, solo dall’indirizzo aperto: non si salva e non entra nel file. */
  chiave?: string;
}

/** Calcola l’impronta dal link canonico intero, anche se il tema ha perso esercizi. */
export async function identifyExam(
  tema: string, code: string, title: string | undefined, crypto: Pick<SubtleCrypto, 'digest'>,
): Promise<Exam | undefined> {
  const config = decodeVerifica(code);
  if (!config || !THEME_ID_PATTERN.test(tema)) return;
  const codice = encodeVerifica(config);
  const titolo = cleanTitle(title) ?? '';
  const input = new TextEncoder().encode([tema, codice, titolo].join('\n'));
  const hash = new Uint8Array(await crypto.digest('SHA-256', input), 0, 6);
  const impronta = Array.from(hash, (byte) => byte.toString(16).padStart(2, '0')).join('');
  return { tema, codice, titolo, impronta, config };
}

/** Identità completa del gruppo, condivisa da ricorrezione, avvisi e firme. */
export function examGroupKey({ tema, codice, titolo }: Pick<Exam, 'tema' | 'codice' | 'titolo'>): string {
  return JSON.stringify([tema, codice, titolo]);
}

/** Generatore fissato per il formato 1. */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** I semi del formato 1 sono interi senza segno a 32 bit. */
export function isSeed(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= 0xffffffff;
}

/** Seleziona gli esercizi disponibili e conta quelli mancanti rispetto al link. */
export function selectExamExercises(config: Verifica, exercises: readonly Exercise[], seed: number | null) {
  if (config.mode === 'f') {
    const byId = new Map(exercises.map((exercise) => [exercise.id, exercise]));
    const selected = config.ids.flatMap((id) => byId.get(id) ?? []);
    return { exercises: selected, missing: config.ids.length - selected.length };
  }
  if (!isSeed(seed)) throw new RangeError('Seme della verifica non valido');
  const random = mulberry32(seed);
  const pool = eligible(exercises, config.scope).sort((a, b) => a.id < b.id ? -1 : Number(a.id > b.id));
  const selected = DIFFICULTIES.flatMap((difficulty) =>
    shuffle(pool.filter((exercise) => exercise.difficulty === difficulty), random).slice(0, config.counts[difficulty]),
  );
  const requested = DIFFICULTIES.reduce((sum, difficulty) => sum + config.counts[difficulty], 0);
  return { exercises: sortExercises(selected), missing: requested - selected.length };
}
