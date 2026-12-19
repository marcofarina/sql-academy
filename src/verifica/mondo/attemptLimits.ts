/** Limiti del tentativo che garantiscono lo spazio per le due consegne nel file v3. */
import type { Attempt } from '../attempt.ts';

const encoder = new TextEncoder();
const MAX_LOG_EVENTS = 7000;

/** Tiene conto anche dei caratteri che JSON deve rappresentare con escape. */
export function worldQueryFits(query: string): boolean {
  return query.length <= 10_000 && encoder.encode(JSON.stringify(query)).length <= 20_000;
}

/**
 * Oltre il budget conserva gli eventi unici, compresi gli esiti distinti di ogni
 * esercizio. Contatori delle verifiche e risposte restano integri.
 */
export function limitWorldLog(attempt: Attempt): Attempt {
  const { registro } = attempt;
  if (registro.length <= MAX_LOG_EVENTS) return attempt;
  const seen = new Set<string>();
  const redundant = registro.findLastIndex(event => {
    const key = event.tipo === 'verifica' ? `${event.tipo}:${event.esercizio}:${event.esito}`
      : event.tipo === 'incolla' ? `${event.tipo}:${event.esercizio}`
      : event.tipo === 'scaricamento' ? event.tipo : undefined;
    if (key === undefined) return false;
    if (seen.has(key)) return true;
    seen.add(key);
    return false;
  });
  return redundant < 0 ? attempt : { ...attempt, registro: registro.filter((_, index) => index !== redundant) };
}
