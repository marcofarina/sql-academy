/** Testi comuni alla pagina di ricorrezione, al CSV e al documento .docx. */
import type { PartialScore } from '../exercises/partial.ts';
import { VERIFY_MAX_ROWS } from '../exercises/verify.ts';
import type { GradedAnswer, GradedExam, SignatureStatus } from './regrade.ts';

/** Esito di una risposta, con la maiuscola. */
export const VERDICT: Record<string, string> = {
  corretto: 'Corretta', sbagliato: 'Sbagliata', errore: 'Errore', tempo: 'Tempo', vuoto: 'Vuota',
};

/** Stato della firma: etichetta breve, valore nel CSV e spiegazione. */
export const SIGNATURE: Record<SignatureStatus, { label: string; csv: string; text: string }> = {
  valida: { label: 'Valida', csv: 'valida', text: 'La firma è valida: il file non è stato modificato dopo la consegna.' },
  'non-valida': { label: 'File modificato', csv: 'non valida', text: 'La firma non corrisponde: il file è stato modificato dopo la consegna, oppure la password di firma non è quella della prova.' },
  mancante: { label: 'Mancante', csv: 'mancante', text: 'La prova era firmata, ma questo file non ha la firma: qualcuno l’ha tolta.' },
  assente: { label: 'Senza firma', csv: 'assente', text: 'La prova è stata creata senza password di firma: il file non ha firma.' },
  'non-controllata': { label: 'Da controllare', csv: 'non controllata', text: 'Il file è firmato. Scrivi la password di firma per controllarla.' },
};

const time = (s: string) => new Date(s).toLocaleString('it-IT');

/** Note della ricorrezione con data e ora complete, per il CSV e il documento. */
export function regradeNotes(r: GradedExam): string {
  return [r.file.sblocco && `sbloccata ${time(r.file.sblocco.at)}`, r.file.chiusura.motivo === 'scadenza' && 'tempo scaduto', r.mismatch && 'punti del file diversi dal ricalcolo', r.exam.config.mode === 'e' && (r.reproducible ? 'estrazione confermata' : 'estrazione non riproducibile')].filter(Boolean).join(' · ');
}

const many = (n: number, one: string, other: string) => `${n} ${n === 1 ? one : other}`;

/** Le misure dei punti parziali in una frase, per esempio «Colonne giuste 3 su 3, righe giuste 8 su 10 e 4 righe in più.» */
export function describePartial(score: PartialScore): string {
  const { columns, rows, order } = score;
  const extraColumns = columns.actual - columns.matched;
  const parts = [`Colonne giuste ${columns.matched} su ${columns.expected}${extraColumns > 0 ? ` e ${many(extraColumns, 'colonna', 'colonne')} in più` : ''}`];
  if (rows.truncated) {
    parts.push(`righe non confrontate, perché il risultato supera ${VERIFY_MAX_ROWS.toLocaleString('it-IT')} righe`);
  } else {
    const extraRows = rows.actual - rows.common;
    parts.push(`righe giuste ${rows.common} su ${rows.expected}${extraRows > 0 ? ` e ${many(extraRows, 'riga', 'righe')} in più` : ''}`);
    if (order && order.common > 0) {
      parts.push(order.inOrder === order.common
        ? 'righe giuste nell’ordine richiesto'
        : `${order.inOrder} righe giuste su ${order.common} nell’ordine richiesto`);
    }
  }
  return `${parts.join(', ')}.`;
}

/** Il motivo dei punti di una risposta non corretta, o `null` se l’esito basta a spiegarli. */
export function pointsReason(answer: GradedAnswer): string | null {
  if (answer.partial) return describePartial(answer.partial);
  if (answer.verdict === 'sbagliato') return 'La query non restituisce un risultato da confrontare con quello atteso.';
  return null;
}

/** Nota sui punti cambiati dal docente, o `null` se valgono quelli calcolati dal sito. */
export function overrideNote(answer: GradedAnswer): string | null {
  return answer.points === answer.auto ? null : `Punti cambiati dal docente; il sito ne aveva calcolati ${answer.auto}.`;
}
