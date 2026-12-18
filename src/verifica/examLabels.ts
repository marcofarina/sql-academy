/** Etichette delle regole e dello stato delle risposte. */
import type { Answer } from './attempt.ts';

export const FEEDBACK_LABEL = { f: 'Solo alla fine', s: 'Corretta o no', t: 'Con la tabella attesa' } as const;

export const FEEDBACK_TIMING = { f: 'esito alla fine', s: 'esito dopo ogni esercizio', t: 'esito con la tabella attesa' } as const;

export const HINT_LABEL = { n: 'Nessuno', p: 'Solo il primo suggerimento', t: 'Tutti i suggerimenti' } as const;

/** Le stesse regole, brevi: nelle istruzioni e nei selettori. */
export const HINT_SHORT = { n: 'Nessuno', p: 'Il primo', t: 'Tutti' } as const;

const ANSWER_STATUS = {
  scritto: 'risposta scritta',
  corretto: 'risposta corretta',
  sbagliato: 'risposta sbagliata',
  errore: 'errore SQL',
  tempo: 'query interrotta',
  modifica: 'modificata dopo la verifica',
  vuoto: 'senza risposta',
};

/** Stato della risposta nell’editor rispetto all’ultima verifica. */
export function answerStatus(answer: Readonly<Answer>) {
  if (answer.verificata && answer.query !== answer.verificata.query) return 'modifica';
  if (!answer.query.trim()) return 'vuoto';
  return answer.verificata?.esito ?? 'scritto';
}

/** Etichetta di stato associata al numero dell’esercizio nella barra. */
export function answerLabel(answer: Readonly<Answer>) {
  return ANSWER_STATUS[answerStatus(answer)];
}
