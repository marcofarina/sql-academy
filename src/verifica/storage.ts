/** Archivio locale delle verifiche. La modalità temporanea dello zaino usa un’altra area. */
import { cleanTitle } from '../consegna/consegna.ts';
import { THEME_ID_PATTERN } from '../themes/contract.ts';
import { isOpen, reduceAttempt, startAttempt, type Action, type Attempt, type AttemptContext, type AttemptView } from './attempt.ts';
import { advanceAttempt, type AttemptAction, type GradeQuery } from './grading.ts';
import { decodeVerifica, encodeVerifica, type Verifica } from './link.ts';
import { limitWorldLog, worldQueryFits } from './mondo/attemptLimits.ts';
import { object, validAttempt } from './savedAttempt.ts';
import type { Exam } from './selection.ts';

const PREFIX = 'sql-academy:verifica:';
const KEY_PATTERN = /^sql-academy:verifica:[0-9a-f]{12}$/;
const RETENTION_MS = 30 * 24 * 60 * 60 * 1000;

interface SavedExam {
  version: 1;
  tema: string;
  codice: string;
  titolo: string;
  tentativi: unknown[];
}

export interface ExamArchive {
  attempts: readonly Attempt[];
  /** Tentativi chiusi con esercizi tolti dal tema: non si mostrano, ma si riscrivono intatti. */
  hidden: readonly Attempt[];
  /** Copia letta dall’archivio, per rilevare modifiche e cancellazioni prima di scrivere. */
  text: string | null;
  /** L’impronta breve è già occupata da una prova con un’altra identità. */
  conflict?: true;
}

function readSavedExam(text: string | null): { saved: SavedExam; config: Verifica } | undefined {
  try {
    const data: unknown = JSON.parse(text ?? 'null');
    if (!object(data) || data.version !== 1 || typeof data.tema !== 'string' || !THEME_ID_PATTERN.test(data.tema) ||
      typeof data.codice !== 'string' || typeof data.titolo !== 'string' || (cleanTitle(data.titolo) ?? '') !== data.titolo ||
      !Array.isArray(data.tentativi)) return;
    const config = decodeVerifica(data.codice);
    if (!config || encodeVerifica(config) !== data.codice) return;
    const { tema, codice, titolo, tentativi } = data;
    return { saved: { version: 1, tema, codice, titolo, tentativi }, config };
  } catch {
    return undefined;
  }
}

function isExpired(attempt: Attempt, now: number): boolean {
  const last = isOpen(attempt) ? attempt.ultimoSegno : (attempt.chiusuraFinale ?? attempt.chiusura)!.at;
  return now - last > RETENTION_MS;
}

function storageKeys(storage: Storage): string[] {
  return Array.from({ length: storage.length }, (_, i) => storage.key(i)).filter((key) => key !== null);
}

/** Legge i tentativi della prova, nell’ordine di creazione, scartando quelli illeggibili o fuori conservazione. */
export function loadExam(
  storage: Storage | null, exam: Exam, exerciseIds: ReadonlySet<string>, now: number,
): ExamArchive {
  try {
    const text = storage?.getItem(PREFIX + exam.impronta) ?? null;
    const data = readSavedExam(text);
    if (!data) return { attempts: [], hidden: [], text };
    if (data.saved.tema !== exam.tema || data.saved.codice !== exam.codice || data.saved.titolo !== exam.titolo) {
      return { attempts: [], hidden: [], text, conflict: true };
    }
    const kept = data.saved.tentativi.filter(
      (value): value is Attempt => validAttempt(value, data.config) && !isExpired(value, now),
    );
    const attempts = kept.filter((value) => validAttempt(value, data.config, exerciseIds));
    // Un tentativo chiuso resta scaricabile se il tema ritrova i suoi esercizi: non va perso alla prossima scrittura.
    const hidden = kept.filter((value) => !attempts.includes(value) && !isOpen(value));
    // Uno storico valido può contenere più tentativi, di cui al massimo uno aperto.
    return { attempts: attempts.filter((a, i) => !isOpen(a) || i === attempts.findLastIndex(isOpen)), hidden, text };
  } catch {
    return { attempts: [], hidden: [], text: null };
  }
}

/** Restituisce prima il tentativo in corso, altrimenti il riepilogo dell’ultimo, se esiste. */
export function currentAttemptIndex(archive: ExamArchive): number {
  const open = archive.attempts.findIndex(isOpen);
  return open >= 0 ? open : archive.attempts.length - 1;
}

function writeAttempt(
  storage: Storage | null, exam: Exam, archive: ExamArchive, index: number, view: AttemptView,
): ExamArchive | undefined {
  const attempts = [...archive.attempts];
  attempts[index] = view.attempt;
  if (archive.conflict || attempts.filter(isOpen).length > 1) return;
  const { tema, codice, titolo, impronta } = exam;
  const key = PREFIX + impronta;
  try {
    // Una correzione in ritardo non ripristina dati cancellati o già modificati da un’altra pagina.
    if (!storage || storage.getItem(key) !== archive.text) return;
    const tentativi = [...attempts, ...archive.hidden].sort((a, b) => a.inizio - b.inizio);
    const text = JSON.stringify({ version: 1, tema, codice, titolo, tentativi });
    storage.setItem(key, text);
    return { attempts, hidden: archive.hidden, text };
  } catch {
    return undefined;
  }
}

/** Avvia e salva un nuovo tentativo prima di mostrarlo. Il chiamante raccoglie nome, seme e conferma. */
export function beginExamAttempt(
  storage: Storage | null, exam: Exam, archive: ExamArchive, exercises: AttemptContext['exercises'],
  student: { name: string; seb: boolean; seed: number | null; userAgent?: string }, at: number,
) {
  if (archive.attempts.some(isOpen) || (exam.mondo && (!student.seb || student.name.length > 200))) return;
  const view = startAttempt({ config: exam.config, exercises }, student.name, student.seb, student.seed, at, student.userAgent);
  if (!view) return;
  const index = archive.attempts.length;
  const saved = writeAttempt(storage, exam, archive, index, view);
  if (saved) return { archive: saved, index, view };
}

/** Salva subito query ed eventi del browser, anche se la pagina si sta chiudendo. */
export function saveExamAction(
  storage: Storage | null, exam: Exam, archive: ExamArchive, index: number, view: AttemptView,
  action: Exclude<Action, { risposte: unknown }>, at: number, exercises: AttemptContext['exercises'],
) {
  if (archive.attempts[index] !== view.attempt) return;
  if (action.tipo === 'sblocco' && archive.attempts.some(isOpen)) return;
  if (exam.mondo && 'query' in action && !worldQueryFits(action.query)) return { archive, view };
  const next = reduceAttempt(view, action, at, { config: exam.config, exercises });
  return saveTransition(storage, exam, archive, index, view, next);
}

function saveTransition(storage: Storage | null, exam: Exam, archive: ExamArchive, index: number, view: AttemptView, next: AttemptView) {
  if (next === view) return { archive, view };
  const viewToSave = exam.mondo ? { ...next, attempt: limitWorldLog(next.attempt) } : next;
  const saved = writeAttempt(storage, exam, archive, index, viewToSave);
  return saved ? { archive: saved, view: viewToSave } : undefined;
}

/** Applica un evento ed esegue l’eventuale correzione prima di salvare la chiusura. */
export async function applyExamAction(
  storage: Storage | null, exam: Exam, archive: ExamArchive, index: number, view: AttemptView,
  action: AttemptAction, at: number, exercises: AttemptContext['exercises'], grade: GradeQuery,
) {
  if (archive.attempts[index] !== view.attempt) return;
  if (action.tipo === 'sblocco' && archive.attempts.some(isOpen)) return;
  const next = await advanceAttempt(view, action, at, { config: exam.config, exercises }, grade);
  return saveTransition(storage, exam, archive, index, view, next);
}

/** Cancella tutte le chiavi delle verifiche, anche di versioni future, dall’archivio ricevuto. */
export function clearExams(storage: Storage | null): void {
  if (!storage) return;
  try {
    for (const key of storageKeys(storage)) {
      if (key.startsWith(PREFIX)) storage.removeItem(key);
    }
  } catch {
    // Il browser nega l’accesso all’archivio.
  }
}

/** All’avvio elimina i tentativi scaduti e le chiavi vuote del formato corrente. */
export function pruneExams(storage: Storage | null, now: number, exam?: Exam): void {
  if (!storage) return;
  try {
    for (const key of storageKeys(storage)) {
      if (!KEY_PATTERN.test(key)) continue;
      const text = storage.getItem(key);
      const data = readSavedExam(text);
      if (!data) continue;
      if (exam && key === PREFIX + exam.impronta &&
        (data.saved.tema !== exam.tema || data.saved.codice !== exam.codice || data.saved.titolo !== exam.titolo)) continue;
      const attempts = data.saved.tentativi.filter((value) => validAttempt(value, data.config) && !isExpired(value, now));
      if (storage.getItem(key) !== text) continue;
      if (attempts.length === 0) storage.removeItem(key);
      else if (attempts.length !== data.saved.tentativi.length) {
        storage.setItem(key, JSON.stringify({ ...data.saved, tentativi: attempts }));
      }
    }
  } catch {
    // Il browser nega l’accesso all’archivio.
  }
}
