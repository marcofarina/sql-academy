/** Testi comuni alla pagina di ricorrezione, al CSV e al documento .docx. */
import type { GradedExam, SignatureStatus } from './regrade.ts';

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
