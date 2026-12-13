/** Stato della prova, registro e riduttore. L’ora e gli esiti di SQLite arrivano dal chiamante. */
import type { Exercise } from '../themes/contract.ts';
import type { Verifica } from './link.ts';
import { isSeed, selectExamExercises } from './selection.ts';

export type Verdict = 'corretto' | 'sbagliato' | 'errore' | 'tempo';
export type FinalVerdict = Verdict | 'vuoto';
export type ExitSignal = 'schermo-intero' | 'fuoco' | 'scheda';
export type Exit = { at: number; segnali: ExitSignal[]; esercizio: string };
export type LogEvent =
  | { tipo: 'inizio'; at: number; seb: boolean }
  | ({ tipo: 'uscita'; durata: number } & Exit)
  | { tipo: 'ricarica'; at: number; durata: number }
  | { tipo: 'incolla'; at: number; esercizio: string; caratteri: number }
  | { tipo: 'aiuto'; at: number; esercizio: string; suggerimento: number }
  | { tipo: 'verifica'; at: number; esercizio: string; esito: Verdict }
  | { tipo: 'consegna' | 'scadenza' | 'sblocco' | 'scaricamento'; at: number };

export interface Answer {
  query: string;
  verifiche: number;
  suggerimenti: number;
  verificata: { query: string; esito: Verdict } | null;
}

export interface Closure {
  at: number;
  motivo: 'consegna' | 'scadenza';
  risposte: Record<string, { query: string; esito: FinalVerdict }>;
}

export interface Attempt {
  studente: string;
  seb: boolean;
  userAgent?: string;
  inizio: number;
  seme: number | null;
  esercizi: string[];
  /** Ultimo esercizio aperto, assente nei tentativi salvati prima di F05. */
  esercizioCorrente?: string;
  stato: 'in-corso' | 'chiusa' | 'sbloccata' | 'chiusa-dopo-sblocco';
  risposte: Record<string, Answer>;
  registro: LogEvent[];
  uscitaAperta: Exit | null;
  ultimoSegno: number;
  chiusura: Closure | null;
  sblocco: { at: number } | null;
  chiusuraFinale: Closure | null;
}

export interface AttemptView {
  attempt: Attempt;
  /** La ricarica copre la prova anche quando il browser non ha aperto un episodio. */
  copertaDaRicarica: boolean;
}

export type Action =
  | { tipo: 'ricarica' | 'rientro' | 'segno' | 'sblocco' | 'scaricamento' }
  | { tipo: 'uscita'; esercizio: string; segnale: ExitSignal }
  | { tipo: 'navigazione'; esercizio: string }
  | { tipo: 'query'; esercizio: string; query: string }
  | { tipo: 'incolla'; esercizio: string; caratteri: number }
  | { tipo: 'aiuto'; esercizio: string }
  | { tipo: 'verifica'; esercizio: string; query: string; esito: Verdict }
  | { tipo: 'consegna' | 'scadenza'; risposte: Closure['risposte'] };

export type AttemptContext = { config: Verifica; exercises: readonly Exercise[] };
const EMPTY_ANSWER: Answer = { query: '', verifiche: 0, suggerimenti: 0, verificata: null };

/** Apre un tentativo con gli esercizi disponibili. La regola del nome è dell’interfaccia F05. */
export function startAttempt(
  { config, exercises }: AttemptContext, name: string, seb: boolean, seed: number | null, at: number, userAgent?: string,
): AttemptView | undefined {
  const studente = name.trim();
  if (!studente || (config.mode === 'e' && !isSeed(seed))) return;
  const selected = selectExamExercises(config, exercises, seed);
  if (!selected.exercises.length) return;
  return {
    copertaDaRicarica: false,
    attempt: {
      studente, seb, userAgent, inizio: at, seme: config.mode === 'f' ? null : seed,
      esercizi: selected.exercises.map(({ id }) => id),
      stato: 'in-corso', risposte: {}, registro: [{ tipo: 'inizio', at, seb }],
      uscitaAperta: null, ultimoSegno: at, chiusura: null, sblocco: null, chiusuraFinale: null,
    },
  };
}

/** Indica se il tentativo accetta ancora il lavoro dello studente o è coperto. */
export function isOpen(attempt: Attempt): boolean {
  return attempt.stato === 'in-corso' || attempt.stato === 'sbloccata';
}

/** Indica se serve un rientro esplicito, dopo un’uscita o una ricarica. */
export function isCovered({ attempt, copertaDaRicarica }: AttemptView): boolean {
  return isOpen(attempt) && (copertaDaRicarica || attempt.uscitaAperta !== null);
}

/** Conta anche l’episodio in corso. Una ricarica ha una voce propria nel registro. */
export function exitCount(attempt: Attempt): number {
  return attempt.registro.filter((event) => event.tipo === 'uscita').length + Number(attempt.uscitaAperta !== null);
}

/** Ora della scadenza originaria, anche nel riepilogo di una prova già chiusa o sbloccata. */
export function deadlineOf(attempt: Attempt, config: Verifica): number | null {
  return config.minutes === 0 ? null : attempt.inizio + config.minutes * 60_000;
}

/** Millisecondi residui mentre è attivo il limite di tempo. */
export function remainingTime(attempt: Attempt, config: Verifica, at: number): number | null {
  const deadline = deadlineOf(attempt, config);
  return deadline === null || attempt.stato !== 'in-corso' ? null : Math.max(0, deadline - at);
}

/** Query salvata, verifiche e aiuti di un esercizio, anche prima della prima battuta. */
export function answerOf(attempt: Attempt, id: string): Readonly<Answer> {
  return Object.hasOwn(attempt.risposte, id) ? attempt.risposte[id] : EMPTY_ANSWER;
}

/** Esercizi con una query diversa dall’ultima verificata, nell’ordine della prova. */
export function changedAfterVerification(attempt: Attempt): string[] {
  return attempt.esercizi.filter((id) => {
    const answer = answerOf(attempt, id);
    return answer.verificata !== null && answer.query !== answer.verificata.query;
  });
}

function log(attempt: Attempt, event: LogEvent): Attempt {
  // La chiusura di un episodio aggiunge una voce all’ora in cui era cominciato.
  const registro = [...attempt.registro, event].sort((a, b) => a.at - b.at);
  return { ...attempt, registro };
}

function endExit(attempt: Attempt, at: number): Attempt {
  const exit = attempt.uscitaAperta;
  if (!exit) return attempt;
  return log({ ...attempt, uscitaAperta: null }, { ...exit, tipo: 'uscita', durata: Math.max(0, at - exit.at) });
}

function updateAnswer(attempt: Attempt, id: string, answer: Answer): Attempt {
  return { ...attempt, risposte: { ...attempt.risposte, [id]: answer } };
}

/** Applica un evento valido. Fuoco, visibilità e schermo intero sono verificati da chi invia «rientro». */
export function reduceAttempt(view: AttemptView, action: Action, at: number, context: AttemptContext): AttemptView {
  const { attempt } = view;
  const { config, exercises } = context;
  const deadline = deadlineOf(attempt, config);
  const expired = remainingTime(attempt, config, at) === 0;

  const save = (next: Attempt, copertaDaRicarica = view.copertaDaRicarica): AttemptView =>
    ({ attempt: { ...next, ultimoSegno: at }, copertaDaRicarica });

  if (action.tipo === 'sblocco' && attempt.stato === 'chiusa') {
    return save(log({ ...attempt, stato: 'sbloccata', sblocco: { at } }, { tipo: 'sblocco', at }), false);
  }
  if (!isOpen(attempt)) {
    return action.tipo === 'scaricamento' ? { ...view, attempt: log(attempt, { tipo: 'scaricamento', at }) } : view;
  }

  if (action.tipo === 'ricarica') {
    const lastSeen = expired && deadline !== null ? Math.min(attempt.ultimoSegno, deadline) : attempt.ultimoSegno;
    const next = endExit(attempt, lastSeen);
    return save(log(next, { tipo: 'ricarica', at, durata: Math.max(0, at - attempt.ultimoSegno) }), true);
  }

  if (action.tipo === 'scadenza' || action.tipo === 'consegna') {
    if (action.tipo === 'scadenza' ? !expired : expired) return view;
    const closedAt = action.tipo === 'scadenza' ? deadline! : at;
    const closure = { at: closedAt, motivo: action.tipo, risposte: action.risposte };
    const next = log(endExit(attempt, closedAt), { tipo: action.tipo, at: closedAt });
    return save(attempt.stato === 'sbloccata'
      ? { ...next, stato: 'chiusa-dopo-sblocco', chiusuraFinale: closure }
      : { ...next, stato: 'chiusa', chiusura: closure }, false);
  }

  if (expired) return view;
  switch (action.tipo) {
    case 'segno':
      return save(attempt);
    case 'rientro':
      return isCovered(view) ? save(endExit(attempt, at), false) : view;
    case 'uscita': {
      if (!attempt.esercizi.includes(action.esercizio) || (attempt.seb && action.segnale === 'schermo-intero')) return view;
      const exit = attempt.uscitaAperta;
      if (exit?.segnali.includes(action.segnale)) return view;
      const uscitaAperta = exit
        ? { ...exit, segnali: [...exit.segnali, action.segnale] }
        : { at, segnali: [action.segnale], esercizio: action.esercizio };
      return save({ ...attempt, uscitaAperta });
    }
  }

  if (!('esercizio' in action) || !attempt.esercizi.includes(action.esercizio)) return view;
  const id = action.esercizio;
  const answer = answerOf(attempt, id);
  // L’editor coperto non si usa: una query che arriva ora è stata scritta prima della copertura.
  if (action.tipo === 'query') {
    return action.query === answer.query ? view : save(updateAnswer(attempt, id, { ...answer, query: action.query }));
  }
  if (isCovered(view)) return view;
  switch (action.tipo) {
    case 'navigazione':
      return id === attempt.esercizioCorrente ? view : save({ ...attempt, esercizioCorrente: id });
    case 'incolla':
      return action.caratteri > 0 && Number.isSafeInteger(action.caratteri)
        ? save(log(attempt, { ...action, at }))
        : view;
    case 'verifica': {
      if (config.feedback !== 's' || !action.query.trim()) return view;
      const { esito, query } = action;
      const next = updateAnswer(attempt, id, { ...answer, verifiche: answer.verifiche + 1, verificata: { query, esito } });
      return save(log(next, { tipo: 'verifica', at, esercizio: id, esito }));
    }
    case 'aiuto': {
      const exercise = exercises.find((item) => item.id === id);
      const n = answer.suggerimenti;
      if (!exercise || n >= exercise.hints.length || config.hints === 'n' || (config.hints === 'p' && n >= 1)) return view;
      const next = updateAnswer(attempt, id, { ...answer, suggerimenti: n + 1 });
      return save(log(next, { tipo: 'aiuto', at, esercizio: id, suggerimento: n + 1 }));
    }
  }
}
