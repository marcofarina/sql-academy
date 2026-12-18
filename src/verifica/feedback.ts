/** Visibilità della tabella attesa e attività di verifica per esercizio. */
import type { Verifica } from './link.ts';
import type { LoadedExam } from './regrade.ts';

type Event = { tipo: string; esercizio?: string; esito?: string };

/** Un esito diverso da «Corretta» rende disponibile la tabella per il resto della prova. */
export function expectedTableSeen(feedback: Verifica['feedback'], events: readonly Event[], id: string): boolean {
  return feedback === 't' && events.some(event => event.tipo === 'verifica' && event.esercizio === id &&
    (event.esito === 'sbagliato' || event.esito === 'errore' || event.esito === 'tempo'));
}

/** Il file conserva il totale per esercizio, anche se la prova è stata ripresa. */
export function feedbackActivity({ exam, file }: LoadedExam, index: number) {
  const entry = file.esercizi[index];
  if (exam.config.feedback === 'f' || !entry) return;
  return { checks: entry.verifiche, seen: expectedTableSeen(exam.config.feedback, file.registro, entry.id) };
}

/** Il conteggio delle verifiche mostrato nella pagina di correzione. */
export function checksLabel(n: number) {
  return n === 1 ? '1 verifica' : `${n} verifiche`;
}
