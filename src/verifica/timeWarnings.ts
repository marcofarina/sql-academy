/** Avvisi sugli orari dei file della prova: indizi di un orologio spostato, mai motivi per rifiutare un file. */
import type { ExamFileData } from './regrade.ts';

export type TimeWarning = 'ordine' | 'futuro' | 'durata' | 'lontano' | 'registro';

/** Testi degli avvisi, nella tabella, nel dettaglio e nel CSV. */
export const TIME_WARNING_LABEL: Record<TimeWarning, string> = {
  ordine: 'orari in ordine impossibile',
  futuro: 'orari nel futuro',
  durata: 'durata oltre il tempo',
  lontano: 'inizio lontano dagli altri',
  registro: 'registro incoerente',
};

const MINUTE = 60_000;
const FUTURE_MARGIN = 5 * MINUTE;
const DURATION_MARGIN = 2 * MINUTE;
const DISTANCE = 60 * MINUTE;
const PEERS = 3;

type Item = { file: ExamFileData; minutes: number; impronta: string };

function median(values: number[]): number {
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}

function warningsOf({ file, minutes }: Item, now: number, peers: number[]): TimeWarning[] {
  const at = (s: string) => Date.parse(s);
  const start = at(file.inizio);
  const closure = at(file.chiusura.at);
  const unlock = file.sblocco ? at(file.sblocco.at) : null;
  const final = file.chiusuraFinale ? at(file.chiusuraFinale.at) : null;
  const last = final ?? closure;
  // Riaprendo una prova scaduta, la ricarica si registra prima della scadenza ma con l’ora della riapertura.
  const events = file.registro.filter((event, i) => !(event.tipo === 'ricarica' && file.registro[i + 1]?.tipo === 'scadenza'));
  const log = events.map((event) => at(event.at));
  const result: TimeWarning[] = [];

  const reversed = log.some((t, i) => i > 0 && t < log[i - 1]);
  if (closure < start || (unlock !== null && unlock < closure) || (unlock !== null && final !== null && final < unlock) || reversed) {
    result.push('ordine');
  }
  if ([start, closure, unlock, final, ...log].some((t) => t !== null && t > now + FUTURE_MARGIN)) result.push('futuro');
  const deadline = minutes ? start + minutes * MINUTE : null;
  const declared = file.scadenza === null ? null : at(file.scadenza);
  if (declared !== deadline || (deadline !== null && closure > deadline + DURATION_MARGIN)) result.push('durata');
  if (peers.length >= PEERS && Math.abs(start - median(peers)) > DISTANCE) result.push('lontano');
  const first = events[0];
  const lateEvent = events.some((event) => event.tipo !== 'scaricamento' && at(event.at) > last);
  if (!first || first.tipo !== 'inizio' || log[0] !== start || log.some((t) => t < start) || lateEvent) result.push('registro');
  return result;
}

/**
 * Calcola gli avvisi di ogni file. Il confronto con gli altri inizi usa i file della stessa prova,
 * solo se sono almeno tre; `now` è l’orologio del computer del docente.
 */
export function timeWarnings(items: readonly Item[], now: number): TimeWarning[][] {
  return items.map((item) => {
    const peers = items.filter((other) => other.impronta === item.impronta).map((other) => Date.parse(other.file.inizio));
    return warningsOf(item, now, peers);
  });
}
