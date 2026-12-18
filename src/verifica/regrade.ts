/** Lettura prudente e ricorrezione dei file di verifica, senza usare i punti dichiarati. */
import { partialPoints, type PartialScore } from '../exercises/partial.ts';
import { REWARD } from '../points/points.ts';
import type { Exercise, Theme } from '../themes/contract.ts';
import { copiedValues } from './copiedValues.ts';
import type { GradeDetail, GradeQuery } from './grading.ts';
import { identifyExam, isSeed, selectExamExercises, type Exam } from './selection.ts';
import { deriveKey, SIGNATURE_ALGORITHM, verifyPayload } from './signature.ts';

const MAX_BYTES = 2_000_000;
type Answer = { query: string; esito: string };
type Entry = { id: string; allaChiusura: Answer; finale: Answer | null; verifiche: number; suggerimenti: number };
type Event = { tipo: string; at: string; durata?: number; esercizio?: string; segnali?: string[]; caratteri?: number; suggerimento?: number; esito?: string; seb?: boolean };
export type ExamFileData = { studente: string; inizio: string; scadenza: string | null; chiusura: { at: string; motivo: string }; sblocco: { at: string } | null; chiusuraFinale: { at: string; motivo: string } | null; esercizi: Entry[]; registro: Event[]; punteggio: { allaChiusura: number; finale: number | null; massimo: number; soglia: number; puntiDelSei: number }; estrazione: { seme: number } | null };
/** Firma dichiarata dal file: `null` nei file di versione 1 e senza firma. */
export type FileSignature = { algoritmo: string; valore: string } | null;
export type LoadedExam = {
  file: ExamFileData; exam: Exam; theme: Theme; exercises: Exercise[]; reproducible: boolean;
  version: 1 | 2; signature: FileSignature; payload: Record<string, unknown>;
};
/**
 * Una risposta ricorretta. `points` sono i punti che contano, `auto` quelli
 * calcolati dal sito: diversi solo se il docente li ha cambiati. `partial`
 * sono le misure dei punti parziali di una risposta sbagliata; `message` è il
 * messaggio di SQLite, se la query dà errore.
 */
export type GradedAnswer = {
  query: string; verdict: string; points: number; auto: number; partial?: PartialScore; message?: string;
  copiedValues?: string[];
};
export type GradedExam = LoadedExam & { close: GradedAnswer[]; final: GradedAnswer[] | null; maximum: number; threshold: number; mismatch: boolean };
const obj = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x);
const str = (x: unknown, max = 10000): x is string => typeof x === 'string' && x.length <= max;
const integer = (x: unknown): x is number => typeof x === 'number' && Number.isSafeInteger(x) && x >= 0;
const date = (x: unknown): x is string => str(x, 40) && Number.isFinite(Date.parse(x));
const closure = (x: unknown): boolean => obj(x) && date(x.at) && (x.motivo === 'consegna' || x.motivo === 'scadenza');
const answer = (x: unknown): boolean => obj(x) && str(x.query) && ['corretto', 'sbagliato', 'errore', 'tempo', 'vuoto'].includes(String(x.esito));

/** Controlla struttura, identità e disponibilità del tema prima di eseguire le query. */
export async function readExamFile(file: File, themes: Theme[]): Promise<LoadedExam> {
  if (file.size > MAX_BYTES) throw new Error('Il file supera il limite di 2 MB.');
  let value: unknown;
  try { value = JSON.parse(await file.text()); } catch { throw new Error('Il file non contiene JSON valido.'); }
  if (!obj(value) || value.formato !== 'sql-academy-verifica') throw new Error('Non è un file di prova di SQL Academy.');
  if (value.versione !== 1 && value.versione !== 2) throw new Error('La versione del formato non è conosciuta.');
  const { firma, ...payload } = value;
  if (value.versione === 2 && !(firma === null || firma === undefined || (obj(firma) && str(firma.algoritmo, 30) && str(firma.valore, 100)))) throw new Error('Firma non valida.');
  const p = value.prova;
  if (!obj(p) || !str(p.tema, 100) || !str(p.codice, 600) || !str(p.titolo, 200) || !str(p.impronta, 12) || !str(p.indirizzo, 2000)) throw new Error('Identità della prova non valida.');
  const exam = await identifyExam(p.tema, p.codice, p.titolo, crypto.subtle);
  if (!exam || exam.impronta !== p.impronta || exam.titolo !== p.titolo || (value.versione === 1 && exam.config.signed)) throw new Error('Identità della prova non valida.');
  const theme = themes.find(t => t.manifest.id === exam.tema);
  if (!theme) throw new Error('Il tema della prova non è disponibile.');
  if (!obj(value.ambiente) || typeof value.ambiente.seb !== 'boolean' || !str(value.ambiente.userAgent, 2000) || !(value.scadenza === null || date(value.scadenza))) throw new Error('Dati dell’ambiente o della scadenza non validi.');
  if (!str(value.studente, 200) || !value.studente.trim() || !date(value.inizio) || !closure(value.chiusura) || !(value.sblocco === null || (obj(value.sblocco) && date(value.sblocco.at))) || !(value.chiusuraFinale === null || closure(value.chiusuraFinale)) || (value.sblocco === null) !== (value.chiusuraFinale === null)) throw new Error('Dati della prova incompleti o non validi.');
  if (!Array.isArray(value.esercizi) || value.esercizi.length < 1 || value.esercizi.length > 30 || !value.esercizi.every(e => obj(e) && str(e.id, 100) && ['facile', 'medio', 'difficile'].includes(String(e.difficolta)) && integer(e.premio) && answer(e.allaChiusura) && (value.chiusuraFinale === null ? e.finale === null : answer(e.finale)) && integer(e.verifiche) && integer(e.suggerimenti))) throw new Error('Elenco delle risposte non valido.');
  if (!Array.isArray(value.registro) || value.registro.length > 10000 || !value.registro.every(e => obj(e) && str(e.tipo, 30) && date(e.at) && (e.durata === undefined || integer(e.durata)) && (e.esercizio === undefined || str(e.esercizio, 100)) && (e.segnali === undefined || (Array.isArray(e.segnali) && e.segnali.length <= 3 && e.segnali.every((signal: unknown) => str(signal, 30)))) && (e.caratteri === undefined || integer(e.caratteri)) && (e.suggerimento === undefined || integer(e.suggerimento)) && (e.esito === undefined || str(e.esito, 30)) && (e.seb === undefined || typeof e.seb === 'boolean'))) throw new Error('Registro non valido.');
  const score = value.punteggio;
  if (!obj(score) || !integer(score.allaChiusura) || !(score.finale === null || integer(score.finale)) || (value.chiusuraFinale === null) !== (score.finale === null) || !integer(score.massimo) || !integer(score.soglia) || !integer(score.puntiDelSei)) throw new Error('Punteggio dichiarato non valido.');
  if (value.sblocco !== null && !exam.config.resume) throw new Error('La prova è stata ripresa dopo la consegna, ma la verifica non lo permette.');
  if (exam.config.mode === 'f' ? value.estrazione !== null : !(obj(value.estrazione) && isSeed(value.estrazione.seme))) throw new Error('Dati di estrazione non validi.');
  const data = value as unknown as ExamFileData;
  const catalog = await theme.loadExercises();
  const ids = data.esercizi.map(e => e.id);
  if (new Set(ids).size !== ids.length) throw new Error('Esercizi ripetuti nel file.');
  const exercises = ids.map(id => catalog.find(e => e.id === id));
  if (exercises.some(e => !e)) throw new Error('Uno o più esercizi non sono disponibili nel tema.');
  const selected = selectExamExercises(exam.config, catalog, data.estrazione?.seme ?? null);
  const reproducible = selected.exercises.map(e => e.id).join('\n') === ids.join('\n') && selected.missing === 0;
  if (exam.config.mode === 'f' && !reproducible) throw new Error('Gli esercizi non corrispondono alla prova.');
  const signature = value.versione === 2 ? (firma ?? null) as FileSignature : null;
  return { file: data, exam, theme, exercises: exercises as Exercise[], reproducible, version: value.versione, signature, payload };
}

/** Stato della firma di un file nella ricorrezione. */
export type SignatureStatus = 'valida' | 'non-valida' | 'mancante' | 'assente' | 'non-controllata';

/**
 * Controlla le firme con la password del docente, ricavando la chiave una volta per prova.
 * Senza password i file firmati risultano non controllati.
 */
export async function checkSignatures(
  loaded: readonly LoadedExam[], password: string, subtle: Pick<SubtleCrypto, 'importKey' | 'deriveBits' | 'verify'>,
): Promise<SignatureStatus[]> {
  const keys = new Map<string, Promise<string>>();
  return Promise.all(loaded.map(async ({ exam, signature, payload }) => {
    if (!exam.config.signed) return 'assente';
    if (!signature || signature.algoritmo !== SIGNATURE_ALGORITHM) return 'mancante';
    if (!password) return 'non-controllata';
    const identity = [exam.tema, exam.codice, exam.titolo].join('\n');
    let key = keys.get(identity);
    if (!key) {
      key = deriveKey(password, exam, subtle);
      keys.set(identity, key);
    }
    return await verifyPayload(payload, signature.valore, await key, subtle) ? 'valida' : 'non-valida';
  }));
}

/** Riesegue ogni risposta in sequenza e calcola i premi dal catalogo corrente. */
export async function regradeExam(loaded: LoadedExam, grade: GradeQuery | ((exercise: Exercise, query: string) => Promise<GradeDetail>)): Promise<GradedExam> {
  const run = async (final: boolean) => {
    const result: GradedAnswer[] = [];
    for (let i = 0; i < loaded.exercises.length; i++) {
      const entry = loaded.file.esercizi[i];
      const query = (final ? entry.finale! : entry.allaChiusura).query;
      const graded = query.trim() ? await grade(loaded.exercises[i], query) : 'vuoto';
      const { verdict, message, partial } = typeof graded === 'string' ? { verdict: graded, message: undefined, partial: undefined } : graded;
      const reward = REWARD[loaded.exercises[i].difficulty];
      const auto = verdict === 'corretto' ? reward : verdict === 'sbagliato' && partial ? partialPoints(partial.fraction, reward) : 0;
      const fragments = verdict === 'corretto' || verdict === 'sbagliato' ? copiedValues(loaded.exercises[i], query) : [];
      result.push({ query, verdict, points: auto, auto, ...(partial ? { partial } : {}), ...(message ? { message } : {}),
        ...(fragments.length ? { copiedValues: fragments } : {}) });
    }
    return result;
  };
  const close = await run(false);
  const final = loaded.file.chiusuraFinale ? await run(true) : null;
  const maximum = loaded.exercises.reduce((sum, e) => sum + REWARD[e.difficulty], 0);
  const threshold = Math.ceil(maximum * loaded.exam.config.threshold / 100);
  // Il file dichiara il punteggio pieno, senza punti parziali: il controllo usa quello.
  const sum = (items: typeof close) => items.reduce((n, item) => n + (item.verdict === 'corretto' ? item.auto : 0), 0);
  const declared = loaded.file.punteggio;
  const mismatch = declared.allaChiusura !== sum(close) || declared.finale !== (final ? sum(final) : null) || declared.massimo !== maximum || declared.soglia !== loaded.exam.config.threshold || declared.puntiDelSei !== threshold;
  return { ...loaded, close, final, maximum, threshold, mismatch };
}

/** Punti cambiati dal docente: `undefined` dove valgono quelli automatici. */
export type PointsOverride = (phase: 'close' | 'final', index: number) => number | undefined;

/** La prova con i punti cambiati dal docente al posto di quelli automatici. */
export function withOverrides(row: GradedExam, override: PointsOverride): GradedExam {
  const apply = (phase: 'close' | 'final', answers: GradedAnswer[]) =>
    answers.map((answer, i) => ({ ...answer, points: override(phase, i) ?? answer.auto }));
  return { ...row, close: apply('close', row.close), final: row.final && apply('final', row.final) };
}

/** Prepara un CSV UTF-8 con BOM, separatore italiano e celle protette dalle formule. */
export function csvCell(value: string | number): string {
  let text = String(value);
  if (/^[=+\-@]/.test(text.trimStart()) || (text.length > 0 && text.charCodeAt(0) < 32)) text = `'${text}`;
  return `"${text.replaceAll('"', '""')}"`;
}
/** Serializza righe CSV per Excel e Fogli Google. */
export function csvRows(rows: (string | number)[][]): string {
  return '\ufeff' + rows.map(row => row.map(csvCell).join(';')).join('\r\n');
}
