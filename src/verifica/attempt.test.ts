/** Casi di ripresa e chiusura del motore, con orari controllati e SQLite locale. */
import { assert, expect, test, vi } from 'vitest';
import { createNodeEngine } from '../sql/testing/nodeEngine.ts';
import type { Exercise } from '../themes/contract.ts';
import {
  answerOf, changedAfterVerification, exitCount, isCovered, reduceAttempt, remainingTime, startAttempt,
  type Action, type AttemptContext,
} from './attempt.ts';
import { advanceAttempt, examScore, sqlGrader } from './grading.ts';
import { decodeVerifica } from './link.ts';

const exercises: Exercise[] = (['facile', 'medio', 'difficile'] as const).map((difficulty, i) => ({
  id: `ex-00${i + 1}`, chapter: 'una-tabella', difficulty, keywords: [],
  title: 'Esercizio', prompt: 'Leggi la tabella', expectedQuery: 'SELECT id FROM dati',
  hints: ['Leggi', 'Controlla'], tables: ['dati'],
}));
const context: AttemptContext = { config: decodeVerifica('1.f.1.p.sr.61.1.2.3')!, exercises };
const start = 1_000_000;
const due = start + 60_000;
const grade = async () => 'corretto' as const;

function setup(options = context, seb = false) {
  let view = startAttempt(options, ' Anna Bianchi ', seb, null, start)!;
  return {
    get view() { return view; },
    apply(action: Action, elapsed: number) {
      view = reduceAttempt(view, action, start + elapsed, options);
      return view;
    },
  };
}

test('avvia solo con nome e almeno un esercizio disponibile e conserva l’ordine fisso', () => {
  const view = setup().view;
  expect(view.attempt).toMatchObject({
    studente: 'Anna Bianchi', stato: 'in-corso', esercizi: ['ex-001', 'ex-002', 'ex-003'], seme: null,
    registro: [{ tipo: 'inizio', at: start, seb: false }],
  });
  expect(isCovered(view)).toBe(false);
  expect(startAttempt(context, '   ', false, null, start)).toBeUndefined();
  expect(startAttempt({ ...context, exercises: [] }, 'Anna', false, null, start)).toBeUndefined();
});

test('un episodio conserva il primo esercizio, assorbe tutti i segnali e si chiude al rientro', () => {
  const run = setup();
  run.apply({ tipo: 'uscita', esercizio: 'ex-001', segnale: 'schermo-intero' }, 100);
  expect(isCovered(run.view)).toBe(true);
  run.apply({ tipo: 'uscita', esercizio: 'ex-002', segnale: 'fuoco' }, 120);
  const same = run.view;
  expect(run.apply({ tipo: 'uscita', esercizio: 'ex-002', segnale: 'fuoco' }, 130)).toBe(same);
  // L’ultima battuta salvata in ritardo, dopo la copertura, non si perde; aiuti e verifiche sì.
  expect(run.apply({ tipo: 'aiuto', esercizio: 'ex-001' }, 135)).toBe(same);
  expect(answerOf(run.apply({ tipo: 'query', esercizio: 'ex-001', query: 'SELECT 1' }, 140).attempt, 'ex-001').query).toBe('SELECT 1');
  expect(isCovered(run.view)).toBe(true);
  run.apply({ tipo: 'uscita', esercizio: 'ex-002', segnale: 'scheda' }, 150);
  expect(exitCount(run.view.attempt)).toBe(1);
  run.apply({ tipo: 'rientro' }, 400);
  expect(isCovered(run.view)).toBe(false);
  expect(run.view.attempt.registro.at(-1)).toEqual({
    tipo: 'uscita', at: start + 100, esercizio: 'ex-001', durata: 300, segnali: ['schermo-intero', 'fuoco', 'scheda'],
  });
  run.apply({ tipo: 'uscita', esercizio: 'ex-002', segnale: 'fuoco' }, 401);
  expect(exitCount(run.view.attempt)).toBe(2);
});

test('in SEB ignora i segnali di uscita e registra l’ambiente', () => {
  const run = setup(context, true);
  const initial = run.view;
  for (const segnale of ['schermo-intero', 'fuoco', 'scheda'] as const) {
    expect(run.apply({ tipo: 'uscita', esercizio: 'ex-001', segnale }, 100)).toBe(initial);
  }
  expect(initial.attempt.registro[0]).toEqual({ tipo: 'inizio', at: start, seb: true });
});

test('la ricarica di una prova coperta chiude l’episodio al segno di vita e copre fino al rientro', () => {
  const run = setup();
  run.apply({ tipo: 'uscita', esercizio: 'ex-001', segnale: 'scheda' }, 500);
  run.apply({ tipo: 'segno' }, 10_000);
  run.apply({ tipo: 'ricarica' }, 12_000);
  expect(run.view.attempt.uscitaAperta).toBeNull();
  expect(isCovered(run.view)).toBe(true);
  expect(remainingTime(run.view.attempt, context.config, start + 12_000)).toBe(48_000);
  expect(run.view.attempt.registro.slice(1)).toEqual([
    { tipo: 'uscita', at: start + 500, durata: 9_500, segnali: ['scheda'], esercizio: 'ex-001' },
    { tipo: 'ricarica', at: start + 12_000, durata: 2_000 },
  ]);
  run.apply({ tipo: 'ricarica' }, 13_000);
  run.apply({ tipo: 'rientro' }, 14_000);
  expect(isCovered(run.view)).toBe(false);
  expect(exitCount(run.view.attempt)).toBe(1);
  expect(run.view.attempt.registro.at(-1)).toEqual({ tipo: 'ricarica', at: start + 13_000, durata: 1_000 });
});

test('registra incolla, aiuti nell’ordine e verifiche separate dalla query corrente', () => {
  const run = setup();
  const esercizio = 'ex-001';
  run.apply({ tipo: 'incolla', esercizio, caratteri: 8 }, 1);
  run.apply({ tipo: 'aiuto', esercizio }, 2);
  const firstHint = run.view;
  expect(run.apply({ tipo: 'aiuto', esercizio }, 3)).toBe(firstHint);
  run.apply({ tipo: 'query', esercizio, query: 'SELECT 0' }, 4);
  run.apply({ tipo: 'verifica', esercizio, query: 'SELECT 0', esito: 'sbagliato' }, 5);
  run.apply({ tipo: 'query', esercizio, query: 'SELECT 1' }, 6);
  expect(changedAfterVerification(run.view.attempt)).toEqual([esercizio]);
  run.apply({ tipo: 'verifica', esercizio, query: 'SELECT 1', esito: 'corretto' }, 7);
  expect(changedAfterVerification(run.view.attempt)).toEqual([]);
  expect(answerOf(run.view.attempt, esercizio)).toEqual({
    query: 'SELECT 1', verificata: { query: 'SELECT 1', esito: 'corretto' }, verifiche: 2, suggerimenti: 1,
  });
  expect(run.view.attempt.registro.slice(1)).toEqual([
    { tipo: 'incolla', esercizio, caratteri: 8, at: start + 1 },
    { tipo: 'aiuto', esercizio, suggerimento: 1, at: start + 2 },
    { tipo: 'verifica', esercizio, esito: 'sbagliato', at: start + 5 },
    { tipo: 'verifica', esercizio, esito: 'corretto', at: start + 7 },
  ]);
});

test.each(['n', 't'] as const)('con correzione alla fine rispetta la politica aiuti %s', (hints) => {
  const config = { ...context.config, hints, feedback: 'f' as const };
  const run = setup({ ...context, config });
  const esercizio = 'ex-001';
  run.apply({ tipo: 'query', esercizio, query: 'SELECT 1' }, 1);
  const before = run.view;
  expect(run.apply({ tipo: 'verifica', esercizio, query: 'SELECT 1', esito: 'corretto' }, 2)).toBe(before);
  for (const elapsed of [3, 4, 5]) run.apply({ tipo: 'aiuto', esercizio }, elapsed);
  expect(answerOf(run.view.attempt, esercizio).suggerimenti).toBe(hints === 't' ? 2 : 0);
});

test('alla ricarica scade all’ora prevista, senza prolungare l’uscita fino alla riapertura', async () => {
  const run = setup();
  run.apply({ tipo: 'query', esercizio: 'ex-001', query: 'SELECT 1' }, 1);
  run.apply({ tipo: 'uscita', esercizio: 'ex-001', segnale: 'fuoco' }, 2);
  run.apply({ tipo: 'segno' }, 10_000);
  const reopened = await advanceAttempt(run.view, { tipo: 'ricarica' }, due + 50_000, context, grade);
  expect(reopened.attempt.stato).toBe('chiusa');
  expect(isCovered(reopened)).toBe(false);
  expect(reopened.attempt.chiusura).toMatchObject({ at: due, motivo: 'scadenza' });
  expect(reopened.attempt.registro.slice(1)).toEqual([
    { tipo: 'uscita', at: start + 2, durata: 9_998, esercizio: 'ex-001', segnali: ['fuoco'] },
    { tipo: 'scadenza', at: due },
    { tipo: 'ricarica', at: due + 50_000, durata: 100_000 },
  ]);
});

test('prima della scadenza il timer non chiude, all’istante esatto respinge una modifica', async () => {
  const before = setup().view;
  expect(await advanceAttempt(before, { tipo: 'scadenza' }, due - 1, context, grade)).toBe(before);
  const after = await advanceAttempt(before, { tipo: 'query', esercizio: 'ex-001', query: 'SELECT 1' }, due, context, grade);
  expect(after.attempt.chiusura?.risposte['ex-001']).toEqual({ query: '', esito: 'vuoto' });
  expect(after.attempt.chiusura?.at).toBe(due);
});

test.each(['scadenza', 'consegna'] as const)('sblocco una volta sola dopo %s, con due punteggi indipendenti', async (tipo) => {
  const run = setup();
  run.apply({ tipo: 'query', esercizio: 'ex-001', query: 'SELECT 1' }, 1);
  run.apply({ tipo: 'aiuto', esercizio: 'ex-001' }, 2);
  run.apply({ tipo: 'uscita', esercizio: 'ex-001', segnale: 'fuoco' }, 3);
  const at = tipo === 'scadenza' ? due : due - 1;
  const closed = await advanceAttempt(run.view, { tipo }, at, context, grade);
  expect(closed.attempt.uscitaAperta).toBeNull();
  expect(closed.attempt.chiusura?.at).toBe(at);
  expect(examScore(closed.attempt, context)).toEqual({ allaChiusura: 10, finale: null, massimo: 60, soglia: 61, puntiDelSei: 37 });
  const unlocked = reduceAttempt(closed, { tipo: 'sblocco' }, due + 1, context);
  expect(unlocked.attempt.stato).toBe('sbloccata');
  expect(remainingTime(unlocked.attempt, context.config, due + 1)).toBeNull();
  expect(reduceAttempt(unlocked, { tipo: 'sblocco' }, due + 2, context)).toBe(unlocked);
  const edited = reduceAttempt(unlocked, { tipo: 'query', esercizio: 'ex-003', query: 'SELECT 3' }, due + 3, context);
  const finished = await advanceAttempt(edited, { tipo: 'consegna' }, due + 4, context, grade);
  expect(finished.attempt.stato).toBe('chiusa-dopo-sblocco');
  expect(examScore(finished.attempt, context)).toMatchObject({ allaChiusura: 10, finale: 40 });
  expect(reduceAttempt(finished, { tipo: 'sblocco' }, due + 5, context)).toBe(finished);
  expect(await advanceAttempt(finished, { tipo: 'ricarica' }, due + 6, context, grade)).toBe(finished);
});

test('senza la ripresa nel link lo sblocco non riapre la prova', async () => {
  const strict = { ...context, config: decodeVerifica('1.f.1.p.s.61.1.2.3')! };
  expect(strict.config.resume).toBeUndefined();
  const run = setup(strict);
  const closed = await advanceAttempt(run.view, { tipo: 'consegna' }, 1, strict, grade);
  expect(reduceAttempt(closed, { tipo: 'sblocco' }, 2, strict)).toBe(closed);
});

test('ricorregge in SQLite il contenuto finale, anche dopo una verifica iniziale corretta', async () => {
  const engine = createNodeEngine();
  try {
    const run = setup();
    run.apply({ tipo: 'query', esercizio: 'ex-001', query: 'SELECT id FROM dati' }, 1);
    run.apply({ tipo: 'verifica', esercizio: 'ex-001', query: 'SELECT id FROM dati', esito: 'corretto' }, 2);
    run.apply({ tipo: 'query', esercizio: 'ex-001', query: 'DELETE FROM dati; SELECT id FROM dati' }, 3);
    run.apply({ tipo: 'query', esercizio: 'ex-002', query: 'SELECT id FROM dati' }, 4);
    run.apply({ tipo: 'query', esercizio: 'ex-003', query: 'SELECT * FROM inesistente' }, 5);
    const grader = sqlGrader(engine, { key: 'dati', script: 'CREATE TABLE dati (id); INSERT INTO dati VALUES (1)' });
    const gradeQuery = vi.fn(grader);
    const closed = await advanceAttempt(run.view, { tipo: 'consegna' }, start + 6, context, gradeQuery);
    assert(closed.attempt.chiusura);
    expect(Object.values(closed.attempt.chiusura.risposte).map((answer) => answer.esito)).toEqual(['sbagliato', 'corretto', 'errore']);
    expect(gradeQuery).toHaveBeenCalledTimes(3);
  } finally {
    engine.dispose();
  }
});
