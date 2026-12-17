/** Validazione dei tentativi salvati in formato 1, prima della ripresa o della pulizia. */
import { EXERCISE_ID_PATTERN } from '../themes/contract.ts';
import type { Attempt } from './attempt.ts';
import { VERIFICA_MAX, type Verifica } from './link.ts';
import { isSeed } from './selection.ts';

/** Un oggetto JSON indicizzabile, esclusi array e null. */
export const object = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const count = (value: unknown): value is number =>
  typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;
const time = (value: unknown): value is number => count(value) && value <= 8_640_000_000_000_000;
const verdict = (value: unknown) =>
  value === 'corretto' || value === 'sbagliato' || value === 'errore' || value === 'tempo';
const eventExercise = (value: unknown, ids: string[]) => typeof value === 'string' && ids.includes(value);
const exitSignal = (value: unknown) => value === 'schermo-intero' || value === 'fuoco' || value === 'scheda';

function validExit(value: unknown, ids: string[]): boolean {
  return object(value) && time(value.at) && eventExercise(value.esercizio, ids) &&
    Array.isArray(value.segnali) && value.segnali.length > 0 && value.segnali.every(exitSignal) &&
    new Set(value.segnali).size === value.segnali.length;
}

function validLogEvent(value: unknown, ids: string[], config: Verifica, seb: boolean): boolean {
  if (!object(value) || !time(value.at)) return false;
  switch (value.tipo) {
    case 'inizio': return value.seb === seb;
    case 'uscita': return validExit(value, ids) && count(value.durata);
    case 'ricarica': return count(value.durata);
    case 'incolla': return eventExercise(value.esercizio, ids) && count(value.caratteri) && value.caratteri > 0;
    case 'aiuto': return eventExercise(value.esercizio, ids) && count(value.suggerimento) &&
      value.suggerimento > 0 && config.hints !== 'n' && (config.hints === 't' || value.suggerimento === 1);
    case 'verifica': return config.feedback === 's' && eventExercise(value.esercizio, ids) && verdict(value.esito);
    case 'consegna':
    case 'scadenza':
    case 'scaricamento': return true;
    case 'sblocco': return config.resume === true;
    default: return false;
  }
}

function validAnswer(value: unknown, config: Verifica): boolean {
  if (!object(value) || typeof value.query !== 'string' || !count(value.verifiche) || !count(value.suggerimenti)) return false;
  if ((config.hints === 'n' && value.suggerimenti > 0) || (config.hints === 'p' && value.suggerimenti > 1)) return false;
  if (value.verifiche === 0) return value.verificata === null;
  return config.feedback === 's' && object(value.verificata) &&
    typeof value.verificata.query === 'string' && verdict(value.verificata.esito);
}

function validClosure(value: unknown, ids: string[]): boolean {
  if (!object(value) || !time(value.at) || (value.motivo !== 'consegna' && value.motivo !== 'scadenza')) return false;
  const answers = value.risposte;
  return object(answers) && Object.keys(answers).length === ids.length && ids.every((id) => {
    const answer = answers[id];
    return Object.hasOwn(answers, id) && object(answer) && typeof answer.query === 'string' &&
      (answer.query.trim() ? verdict(answer.esito) : answer.esito === 'vuoto');
  });
}

function validLifecycle(value: Record<string, unknown>, ids: string[]): boolean {
  const { stato, chiusura, chiusuraFinale, sblocco, uscitaAperta } = value;
  if (stato === 'in-corso') return chiusura === null && sblocco === null && chiusuraFinale === null;
  if (!validClosure(chiusura, ids)) return false;
  if (stato === 'chiusa') return sblocco === null && chiusuraFinale === null && uscitaAperta === null;
  if (!object(sblocco) || !time(sblocco.at)) return false;
  if (stato === 'sbloccata') return chiusuraFinale === null;
  return stato === 'chiusa-dopo-sblocco' && uscitaAperta === null &&
    object(chiusuraFinale) && chiusuraFinale.motivo === 'consegna' && validClosure(chiusuraFinale, ids);
}

/** Controlla anche gli id disponibili, quando il catalogo del tema è caricato. */
export function validAttempt(value: unknown, config: Verifica, exerciseIds?: ReadonlySet<string>): value is Attempt {
  if (!object(value) || typeof value.studente !== 'string' || !value.studente.trim() ||
    typeof value.seb !== 'boolean' || (value.userAgent !== undefined && typeof value.userAgent !== 'string') ||
    !time(value.inizio) || !time(value.ultimoSegno) ||
    !Array.isArray(value.esercizi) || value.esercizi.length < 1 || value.esercizi.length > VERIFICA_MAX) return false;

  if (config.mode === 'e' ? !isSeed(value.seme) : value.seme !== null) return false;
  const { esercizi: ids, risposte, registro, uscitaAperta, seb, inizio } = value;
  if (!ids.every((id): id is string => typeof id === 'string' && EXERCISE_ID_PATTERN.test(id) &&
    (exerciseIds === undefined || exerciseIds.has(id))) || new Set(ids).size !== ids.length) return false;
  if (config.mode === 'f' && !ids.every((id, i) => config.ids.indexOf(id) > (i === 0 ? -1 : config.ids.indexOf(ids[i - 1])))) return false;
  if (config.mode === 'e' && ids.length > config.counts.facile + config.counts.medio + config.counts.difficile) return false;
  if (value.esercizioCorrente !== undefined && !eventExercise(value.esercizioCorrente, ids)) return false;

  if (!object(risposte) || !Object.entries(risposte).every(([id, answer]) => ids.includes(id) && validAnswer(answer, config))) return false;
  if (uscitaAperta !== null && !validExit(uscitaAperta, ids)) return false;
  if (!Array.isArray(registro) || !registro.every((event) => validLogEvent(event, ids, config, seb))) return false;
  const starts = registro.filter((event) => event.tipo === 'inizio');
  return starts.length === 1 && starts[0].at === inizio && validLifecycle(value, ids);
}
