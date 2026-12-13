/** Nome e contenuto del file della prova nel formato 1. */
import { REWARD } from '../points/points.ts';
import { formatRoute } from '../routing/route.ts';
import type { Exercise } from '../themes/contract.ts';
import { answerOf, deadlineOf, isOpen, type Attempt, type Closure, type LogEvent } from './attempt.ts';
import { examScore } from './grading.ts';
import { SEB_NOTE } from './seb.ts';
import type { Exam } from './selection.ts';

function slug(value: string) {
  return value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+/, '').slice(0, 40).replace(/-+$/, '');
}

/** Compone il nome del file con i segmenti ammessi dal formato. */
export function examFileName({ tema, titolo, impronta }: Exam, attempt: Attempt) {
  const title = titolo ? `${slug(titolo) || 'prova'}-` : '';
  return `verifica-${tema}-${title}${slug(attempt.studente) || 'studente'}-${impronta}.json`;
}

function iso(at: number) {
  return new Date(at).toISOString();
}

function closureInfo(closure: Closure) {
  return { at: iso(closure.at), motivo: closure.motivo };
}

function fileEvent(event: LogEvent) {
  const { at, ...fields } = event;
  return 'durata' in fields
    ? { ...fields, at: iso(at), durata: Math.round(fields.durata / 1000) }
    : { ...fields, at: iso(at) };
}

/** Prepara il JSON da un tentativo chiuso, con le risposte nell’ordine della prova. */
export function examFile(
  attempt: Attempt, exam: Exam, exercises: readonly Exercise[], location: Pick<Location, 'origin' | 'pathname'>, userAgent: string,
) {
  if (isOpen(attempt) || !attempt.chiusura) return;
  const { tema, codice, titolo, impronta, config } = exam;
  const { chiusura, chiusuraFinale, sblocco } = attempt;
  const deadline = deadlineOf(attempt, config);
  const route = formatRoute({ page: 'verifica', themeId: tema, code: codice, title: titolo || undefined });
  const byId = new Map(exercises.map((exercise) => [exercise.id, exercise]));
  return JSON.stringify({
    formato: 'sql-academy-verifica',
    versione: 1,
    prova: { tema, codice, titolo, impronta, indirizzo: `${location.origin}${location.pathname}${route}` },
    studente: attempt.studente,
    ambiente: { seb: attempt.seb, userAgent: attempt.userAgent ?? userAgent, ...(attempt.seb ? { nota: SEB_NOTE } : {}) },
    estrazione: attempt.seme === null ? null : { seme: attempt.seme },
    inizio: iso(attempt.inizio),
    scadenza: deadline === null ? null : iso(deadline),
    chiusura: closureInfo(chiusura),
    sblocco: sblocco ? { at: iso(sblocco.at) } : null,
    chiusuraFinale: chiusuraFinale ? closureInfo(chiusuraFinale) : null,
    esercizi: attempt.esercizi.map((id) => {
      const exercise = byId.get(id)!;
      const { verifiche, suggerimenti } = answerOf(attempt, id);
      return {
        id, difficolta: exercise.difficulty, premio: REWARD[exercise.difficulty],
        allaChiusura: chiusura.risposte[id], finale: chiusuraFinale?.risposte[id] ?? null,
        verifiche, suggerimenti,
      };
    }),
    punteggio: examScore(attempt, { config, exercises }),
    registro: attempt.registro.map(fileEvent),
  }, null, 2);
}
