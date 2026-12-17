/** Persistenza dei tentativi, scadenza dei dati e agganci al ripristino del sito. */
import { webcrypto } from 'node:crypto';
import { afterEach, assert, expect, test, vi } from 'vitest';
import { readProgress, resetThemeProgress } from '../progress/store.ts';
import type { Exercise } from '../themes/contract.ts';
import { CHIAVE_TEMPORANEA } from '../zaino/area.ts';
import { sezioneSqlAcademy } from '../zaino/sezione.ts';
import { answerOf, isCovered, startAttempt } from './attempt.ts';
import { examFile, examFileName } from './examFile.ts';
import { advanceAttempt } from './grading.ts';
import { identifyExam, mulberry32, selectExamExercises } from './selection.ts';
import { applyExamAction, beginExamAttempt, clearExams, currentAttemptIndex, loadExam, pruneExams, saveExamAction } from './storage.ts';

const exercise = (id: string, difficulty: Exercise['difficulty'], chapter: Exercise['chapter'] = 'una-tabella'): Exercise =>
  ({ id, difficulty, chapter, keywords: ['WHERE'], title: '', prompt: '', expectedQuery: '', hints: ['Leggi'], tables: [] });

const exercises = [
  exercise('ex-001', 'facile'), exercise('ex-002', 'facile'), exercise('ex-003', 'facile', 'join'),
  exercise('ex-004', 'medio'), exercise('ex-005', 'medio', 'join'), exercise('ex-006', 'difficile', 'aggregazioni'),
  exercise('ex-007', 'difficile', 'join'), exercise('ex-008', 'difficile', 'una-tabella'),
];
const ids = new Set(exercises.map(({ id }) => id));
const grade = async () => 'corretto' as const;
const start = 1_000_000;
const retention = 30 * 24 * 60 * 60_000;
const seed = 2718281828;
const student = { name: 'Anna Bianchi', seb: false, seed };

test('il file di un’estrazione chiusa conserva il seme, i tempi e gli scaricamenti', async () => {
  const { storage, exam, started } = await setup();
  const location = { origin: 'https://sql.example', pathname: '/test/' };
  const file = (attempt: typeof started.view.attempt) => examFile(attempt, exam, exercises, location, 'Browser di prova', webcrypto.subtle as unknown as SubtleCrypto);
  expect(await file(started.view.attempt)).toBeUndefined();
  const id = started.view.attempt.esercizi[0];
  const left = saveExamAction(storage, exam, started.archive, started.index, started.view,
    { tipo: 'uscita', segnale: 'fuoco', esercizio: id }, start + 500, exercises)!;
  const closed = (await applyExamAction(storage, exam, left.archive, started.index, left.view,
    { tipo: 'consegna' }, start + 2000, exercises, grade))!;
  const downloaded = saveExamAction(storage, exam, closed.archive, started.index, closed.view,
    { tipo: 'scaricamento' }, start + 3000, exercises)!;
  expect(loadExam(storage, exam, ids, start + 3001).attempts[0]).toEqual(downloaded.view.attempt);
  expect(downloaded.view.attempt.ultimoSegno).toBe(closed.view.attempt.ultimoSegno);
  expect(downloaded.view.attempt.chiusura).toEqual(closed.view.attempt.chiusura);
  expect(JSON.parse((await file(downloaded.view.attempt))!)).toMatchObject({
    formato: 'sql-academy-verifica', versione: 2, firma: null,
    prova: { indirizzo: `https://sql.example/test/#/star-wars/verifica/${exam.codice}/Prova` },
    ambiente: { seb: false, userAgent: 'Browser di prova' },
    estrazione: { seme: seed }, scadenza: new Date(start + 60_000).toISOString(),
    sblocco: null, chiusuraFinale: null, punteggio: { allaChiusura: 0, finale: null },
    esercizi: started.view.attempt.esercizi.map((id) => ({ id, allaChiusura: { query: '', esito: 'vuoto' }, finale: null })),
    registro: [
      { tipo: 'inizio', at: new Date(start).toISOString() },
      { tipo: 'uscita', durata: 2, at: new Date(start + 500).toISOString(), segnali: ['fuoco'], esercizio: id },
      { tipo: 'consegna', at: new Date(start + 2000).toISOString() },
      { tipo: 'scaricamento', at: new Date(start + 3000).toISOString() },
    ],
  });
  const french = { ...started.view.attempt, studente: 'Élodie D’Amico' };
  expect(examFileName({ ...exam, titolo: '  Dati & città!  ' }, french))
    .toBe(`verifica-star-wars-dati-citta-elodie-d-amico-${exam.impronta}.json`);
  expect(examFileName({ ...exam, titolo: '' }, french))
    .toBe(`verifica-star-wars-elodie-d-amico-${exam.impronta}.json`);
});

function memoryStorage(): Storage {
  const values = new Map<string, string>();
  return {
    get length() { return values.size; },
    clear: () => values.clear(),
    key: (i) => [...values.keys()][i] ?? null,
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => { values.set(key, value); },
    removeItem: (key) => { values.delete(key); },
  };
}

async function setup(code = '1.e.1.t.s.60.1-1-1.c67') {
  const storage = memoryStorage();
  const exam = (await identifyExam('star-wars', code, 'Prova', webcrypto.subtle))!;
  const key = `sql-academy:verifica:${exam.impronta}`;
  const empty = loadExam(storage, exam, ids, start);
  const started = beginExamAttempt(storage, exam, empty, exercises, student, start)!;
  return { storage, exam, key, empty, started };
}

afterEach(() => vi.unstubAllGlobals());

test('usa le due impronte della specifica e rende equivalenti i link canonici', async () => {
  const fixed = await identifyExam('star-wars', '1.f.50.p.f.60.3.17.42.101', 'Join e gruppi', webcrypto.subtle);
  const variant = await identifyExam('star-wars', '1.f.50.p.f.60.003.17.42.101.', '  Join  e gruppi ', webcrypto.subtle);
  const random = await identifyExam('lotr', '1.e.0.n.s.55.4-3-1.c67', 'Interrogazione', webcrypto.subtle);
  expect(fixed?.impronta).toBe('99a6110ef2bc');
  expect(variant).toEqual(fixed);
  expect(random?.impronta).toBe('6e53a212b849');
  expect(await identifyExam('lotr', '3.f.0.n.s.60.1', undefined, webcrypto.subtle)).toBeUndefined();
});

test('il seme versione 1 produce i valori attesi e l’ordine dei file è ininfluente', async () => {
  const random = mulberry32(seed);
  expect([random(), random(), random()]).toEqual([0.26782554807141423, 0.4003223793115467, 0.6232577697373927]);
  const { exam } = await setup('1.e.0.n.s.60.1-1-1.kwhere');
  const draw = selectExamExercises(exam.config, exercises, seed);
  expect(draw.exercises.map(({ id }) => id)).toEqual(['ex-002', 'ex-004', 'ex-008']);
  expect(draw.missing).toBe(0);
  expect(selectExamExercises(exam.config, exercises.toReversed(), seed)).toEqual(draw);
  expect(selectExamExercises(exam.config, exercises, 0)).not.toEqual(draw);
  expect(selectExamExercises(exam.config, exercises.slice(0, 1), seed).missing).toBe(2);
  expect(startAttempt({ config: exam.config, exercises }, student.name, false, 2 ** 32, start)).toBeUndefined();
});

test('salva subito seme ed esercizi, poi rilegge query e registro con il catalogo aggiornato', async () => {
  const { storage, exam, key, empty, started } = await setup();
  expect(currentAttemptIndex(empty)).toBe(-1);
  expect(JSON.parse(storage.getItem(key)!)).toMatchObject({
    version: 1, tema: exam.tema, codice: exam.codice, titolo: 'Prova',
    tentativi: [{ seme: seed, esercizi: started.view.attempt.esercizi }],
  });
  expect(beginExamAttempt(storage, exam, empty, exercises, student, start)).toBeUndefined();
  expect(beginExamAttempt(storage, exam, started.archive, exercises, student, start)).toBeUndefined();

  const esercizio = started.view.attempt.esercizi[0];
  const saved = await applyExamAction(storage, exam, started.archive, 0, started.view,
    { tipo: 'query', esercizio, query: 'SELECT 1' }, start + 5, exercises, grade);
  assert(saved);
  const changedCatalog = [exercise('ex-000', 'facile'), ...exercises].toReversed();
  const archive = loadExam(storage, exam, new Set(changedCatalog.map(({ id }) => id)), start + 10);
  expect(currentAttemptIndex(archive)).toBe(0);
  expect(archive.attempts[0].esercizi).toEqual(started.view.attempt.esercizi);
  expect(answerOf(archive.attempts[0], esercizio).query).toBe('SELECT 1');
  const reopened = await applyExamAction(storage, exam, archive, 0, { attempt: archive.attempts[0], copertaDaRicarica: false },
    { tipo: 'ricarica' }, start + 10, changedCatalog, grade);
  assert(reopened);
  expect(isCovered(reopened.view)).toBe(true);
  expect(loadExam(storage, exam, ids, start + 11).attempts[0].registro.at(-1)).toEqual({
    tipo: 'ricarica', at: start + 10, durata: 5,
  });
});

test('la ripresa oltre la scadenza salva direttamente il riepilogo', async () => {
  const { storage, exam, started } = await setup();
  const due = start + 60_000;
  const archive = loadExam(storage, exam, ids, due + 50);
  const resumed = await applyExamAction(storage, exam, archive, 0,
    { attempt: archive.attempts[0], copertaDaRicarica: false }, { tipo: 'ricarica' }, due + 50, exercises, grade);
  assert(resumed);
  expect(isCovered(resumed.view)).toBe(false);
  const [closed] = loadExam(storage, exam, ids, due + 100).attempts;
  expect(closed.chiusura).toMatchObject({ at: due, motivo: 'scadenza' });
  expect(closed.stato).toBe('chiusa');
  expect(closed.esercizi).toEqual(started.view.attempt.esercizi);
  expect(closed.registro.at(-1)).toEqual({ tipo: 'ricarica', at: due + 50, durata: 60_050 });
});

test('la consegna conserva lo storico e un nuovo studente può cominciare dopo la chiusura', async () => {
  const { storage, exam, started } = await setup();
  const closed = await applyExamAction(storage, exam, started.archive, 0, started.view,
    { tipo: 'consegna' }, start + 10, exercises, grade);
  assert(closed);
  const next = beginExamAttempt(storage, exam, closed.archive, exercises, { ...student, name: 'Bruno Rossi' }, start + 11);
  assert(next);
  expect(next.index).toBe(1);
  expect(await applyExamAction(storage, exam, next.archive, 0, closed.view,
    { tipo: 'sblocco' }, start + 12, exercises, grade)).toBeUndefined();
  const archive = loadExam(storage, exam, ids, start + 13);
  expect(archive.attempts.map(({ studente, stato }) => [studente, stato])).toEqual([
    ['Anna Bianchi', 'chiusa'], ['Bruno Rossi', 'in-corso'],
  ]);
  expect(currentAttemptIndex(archive)).toBe(1);
});

test('un tentativo chiuso con esercizi tolti dal tema resta nell’archivio dopo nuove scritture', async () => {
  const { storage, exam, started } = await setup();
  const closed = await applyExamAction(storage, exam, started.archive, 0, started.view,
    { tipo: 'consegna' }, start + 10, exercises, grade);
  assert(closed);
  const removed = started.view.attempt.esercizi[0];
  const reduced = exercises.filter(({ id }) => id !== removed);
  const archive = loadExam(storage, exam, new Set(reduced.map(({ id }) => id)), start + 20);
  expect(archive.attempts).toEqual([]);
  const next = beginExamAttempt(storage, exam, archive, reduced, { ...student, name: 'Bruno Rossi' }, start + 30);
  assert(next);
  await applyExamAction(storage, exam, next.archive, next.index, next.view,
    { tipo: 'segno' }, start + 40, reduced, grade);
  expect(loadExam(storage, exam, ids, start + 50).attempts.map(({ studente, stato }) => [studente, stato])).toEqual([
    ['Anna Bianchi', 'chiusa'], ['Bruno Rossi', 'in-corso'],
  ]);
});

test('ignora identità, versioni, esercizi e dati illeggibili senza errori', async () => {
  const { storage, exam, key, started } = await setup();
  const read = () => loadExam(storage, exam, ids, start + 10).attempts;
  const data = JSON.parse(started.archive.text!);
  for (const raw of [
    '{', JSON.stringify({ ...data, version: 2 }), JSON.stringify({ ...data, tema: 'lotr' }),
    JSON.stringify({ ...data, titolo: 'Un’altra prova' }), JSON.stringify({ ...data, codice: '1.f.0.n.s.60.1' }),
    JSON.stringify({ ...data, tentativi: [{ ...data.tentativi[0], registro: [null] }] }),
    JSON.stringify({ ...data, tentativi: [{ ...data.tentativi[0], risposte: { unknown: null } }] }),
    JSON.stringify({ ...data, tentativi: [{ ...data.tentativi[0], stato: 'chiusa' }] }),
  ]) {
    storage.setItem(key, raw);
    expect(read()).toEqual([]);
  }
  storage.setItem(key, started.archive.text!);
  expect(loadExam(storage, exam, new Set(), start + 10).attempts).toEqual([]);
  storage.getItem = () => { throw new Error('Accesso negato'); };
  expect(read()).toEqual([]);
  expect(() => pruneExams(storage, start + 10)).not.toThrow();
});

test('un errore di correzione è ritentabile e una chiusura tardiva rispetta la cancellazione', async () => {
  const { storage, exam, started, key } = await setup();
  const esercizio = started.view.attempt.esercizi[0];
  const edited = await applyExamAction(storage, exam, started.archive, 0, started.view,
    { tipo: 'query', esercizio, query: 'SELECT 1' }, start + 5, exercises, grade);
  assert(edited);
  const close = (grader: typeof grade) =>
    applyExamAction(storage, exam, edited.archive, 0, edited.view, { tipo: 'consegna' }, start + 10, exercises, grader);
  await expect(close(async () => { throw new Error('Worker non disponibile'); })).rejects.toThrow('Worker non disponibile');
  expect(storage.getItem(key)).toBe(edited.archive.text);
  const finishing = close(async () => {
    clearExams(storage);
    return 'corretto';
  });
  expect(await finishing).toBeUndefined();
  expect(storage.getItem(key)).toBeNull();
});

test('conserva 30 giorni dal segno di vita o dall’ultima chiusura e poi toglie le chiavi vuote', async () => {
  const { storage, exam, started, key } = await setup('1.f.0.t.sr.60.1');
  const context = { config: exam.config, exercises };
  const closed = await advanceAttempt(started.view, { tipo: 'consegna' }, start + 10, context, grade);
  const unlocked = await advanceAttempt(closed, { tipo: 'sblocco' }, start + 20, context, grade);
  const final = await advanceAttempt(unlocked, { tipo: 'consegna' }, start + 30, context, grade);
  const newOpen = startAttempt(context, 'Bruno Rossi', false, null, start + 40)!;
  const data = JSON.parse(started.archive.text!);
  storage.setItem(key, JSON.stringify({ ...data, tentativi: [closed.attempt, final.attempt, newOpen.attempt] }));
  storage.setItem('sql-academy:verifica:123456789abc', JSON.stringify({ ...data, version: 2 }));
  storage.setItem('sql-academy:star-wars:v2', 'progressi');
  pruneExams(storage, start + retention + 30);
  expect(loadExam(storage, exam, ids, start + retention + 30).attempts.map(({ stato }) => stato))
    .toEqual(['chiusa-dopo-sblocco', 'in-corso']);
  pruneExams(storage, start + retention + 41);
  expect(storage.getItem(key)).toBeNull();
  expect(storage.getItem('sql-academy:verifica:123456789abc')).not.toBeNull();
  expect(storage.getItem('sql-academy:star-wars:v2')).toBe('progressi');
});

test.each(['azzera', 'esci'])('il comando %s cancella le verifiche locali anche con zaino temporaneo', async (command) => {
  const { storage: localStorage, key } = await setup();
  const sessionStorage = memoryStorage();
  sessionStorage.setItem(CHIAVE_TEMPORANEA, '1');
  vi.stubGlobal('window', { localStorage, sessionStorage });
  localStorage.setItem('sql-academy:verifica:futura', 'formato futuro');
  localStorage.setItem('sql-academy:lotr:sessione', 'locale');
  const before = readProgress('star-wars').epoch;

  if (command === 'azzera') {
    resetThemeProgress('star-wars');
    expect(readProgress('star-wars').epoch).toBe(before + 1);
  } else {
    sezioneSqlAcademy.svuota();
  }

  expect(localStorage.getItem(key)).toBeNull();
  expect(localStorage.getItem('sql-academy:verifica:futura')).toBeNull();
  expect(localStorage.getItem('sql-academy:lotr:sessione')).toBe('locale');
});
