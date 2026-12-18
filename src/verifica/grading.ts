/** Correzione delle query congelate e calcolo dei punteggi della verifica. */
import { hasOuterOrderBy } from '../exercises/compare.ts';
import { partialScore, type PartialScore } from '../exercises/partial.ts';
import { verifyAnswer, type Verdict as SqlVerdict } from '../exercises/verify.ts';
import { REWARD } from '../points/points.ts';
import type { DatabaseSource, SqlEngine } from '../sql/engine.ts';
import type { Exercise } from '../themes/contract.ts';
import {
  answerOf, isOpen, reduceAttempt, remainingTime,
  type Action, type Attempt, type AttemptContext, type AttemptView, type Closure, type Verdict,
} from './attempt.ts';

export type AttemptAction = Exclude<Action, { risposte: Closure['risposte'] }> | { tipo: 'consegna' } | { tipo: 'scadenza' };
export type GradeQuery = (exercise: Exercise, query: string) => Promise<Verdict>;

/** Traduce l’esito di SQLite nel formato che va nel registro della prova. */
export function examVerdict(verdict: SqlVerdict): Verdict {
  switch (verdict.kind) {
    case 'correct': return 'corretto';
    case 'error': return 'errore';
    case 'timeout': return 'tempo';
    default: return 'sbagliato';
  }
}

/**
 * Esito della ricorrezione con l’eventuale messaggio di SQLite, per il
 * documento del docente, e le misure dei punti parziali delle risposte
 * sbagliate che hanno dato un risultato.
 */
export type GradeDetail = { verdict: Verdict; message?: string; partial?: PartialScore };

/** Come `sqlGrader`, ma conserva il messaggio di SQLite e calcola i punti parziali. */
export function sqlDetailedGrader(engine: SqlEngine, source: DatabaseSource): (exercise: Exercise, query: string) => Promise<GradeDetail> {
  return async (exercise, query) => {
    const { verdict, student, expected } = await verifyAnswer(engine, source, exercise.expectedQuery, query);
    if (verdict.kind === 'error') return { verdict: 'errore', message: verdict.message };
    if (verdict.kind === 'correct' || verdict.kind === 'timeout' || !student) return { verdict: examVerdict(verdict) };
    return { verdict: 'sbagliato', partial: partialScore(student, expected, hasOuterOrderBy(exercise.expectedQuery), verdict) };
  };
}

/** Corregge ogni risposta sul database iniziale, con lo stesso confronto dell’addestramento. */
export function sqlGrader(engine: SqlEngine, source: DatabaseSource): GradeQuery {
  return async (exercise, query) => examVerdict((await verifyAnswer(engine, source, exercise.expectedQuery, query)).verdict);
}

async function gradeAnswers(attempt: Attempt, exercises: readonly Exercise[], grade: GradeQuery): Promise<Closure['risposte']> {
  const byId = new Map(exercises.map((exercise) => [exercise.id, exercise]));
  const snapshot = attempt.esercizi.map((id) => ({ id, query: answerOf(attempt, id).query }));
  const answers: [string, Closure['risposte'][string]][] = [];
  // Un database alla volta nel worker. Un errore del motore lascia la chiusura ritentabile.
  for (const { id, query } of snapshot) {
    const exercise = byId.get(id);
    if (!exercise) throw new Error(`Esercizio non disponibile: ${id}`);
    const esito = query.trim() ? await grade(exercise, query) : 'vuoto';
    answers.push([id, { query, esito }]);
  }
  return Object.fromEntries(answers);
}

/** Controlla la scadenza prima di applicare un evento e corregge le query alla chiusura. */
export async function advanceAttempt(
  view: AttemptView, action: AttemptAction, at: number, context: AttemptContext, grade: GradeQuery,
): Promise<AttemptView> {
  if (!isOpen(view.attempt)) {
    return action.tipo === 'consegna' || action.tipo === 'scadenza' ? view : reduceAttempt(view, action, at, context);
  }
  const expired = remainingTime(view.attempt, context.config, at) === 0;
  if (expired || action.tipo === 'consegna') {
    // Alla ripresa registra anche la ricarica. L’episodio aperto finisce all’ultimo segno di vita.
    const before = action.tipo === 'ricarica' ? reduceAttempt(view, action, at, context) : view;
    const risposte = await gradeAnswers(before.attempt, context.exercises, grade);
    return reduceAttempt(before, { tipo: expired ? 'scadenza' : 'consegna', risposte }, at, context);
  }
  if (action.tipo === 'scadenza') return view;
  return reduceAttempt(view, action, at, context);
}

/** Ricava i punti dalle risposte congelate. Gli aiuti non incidono sul premio. */
export function examScore(attempt: Attempt, { config, exercises }: AttemptContext) {
  const byId = new Map(exercises.map((exercise) => [exercise.id, exercise]));
  let massimo = 0;
  let pointsAtClose = 0;
  let finalPoints = 0;
  for (const id of attempt.esercizi) {
    const exercise = byId.get(id);
    if (!exercise) throw new Error(`Esercizio non disponibile: ${id}`);
    const reward = REWARD[exercise.difficulty];
    massimo += reward;
    if (attempt.chiusura?.risposte[id]?.esito === 'corretto') pointsAtClose += reward;
    if (attempt.chiusuraFinale?.risposte[id]?.esito === 'corretto') finalPoints += reward;
  }
  return {
    allaChiusura: attempt.chiusura ? pointsAtClose : null,
    finale: attempt.chiusuraFinale ? finalPoints : null,
    massimo,
    soglia: config.threshold,
    puntiDelSei: Math.floor((massimo * config.threshold + 99) / 100),
  };
}
