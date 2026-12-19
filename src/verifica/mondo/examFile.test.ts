/** Vettore F01 della prova v3 e limiti del file dopo una seconda consegna. */
import { expect, test } from 'vitest';
import { reduceAttempt, startAttempt, type Closure } from '../attempt.ts';
import { examFile } from '../examFile.ts';
import { identifyExam, type Exam } from '../selection.ts';
import { limitWorldLog, worldQueryFits } from './attemptLimits.ts';
import { splitWorldHash } from './examLink.ts';
import { sampleDigest, sampleHash, sampleWorld } from './world.fixture.ts';

const location = { origin: 'https://sql.rainbowbits.cloud', pathname: '/' };
const UA = 'Mozilla/5.0 SEB/3.7.2';
const start = Date.UTC(2026, 11, 18, 9);
const tema = `docente-${sampleDigest}`;
const mondo = { impronta: sampleDigest, titolo: sampleWorld.titolo };
const subtle = crypto.subtle;

test('coincide con impronta e firma del vettore F01', async () => {
  const { titolo, codice, chiave } = splitWorldHash(sampleHash);
  const exam: Exam = { ...(await identifyExam(tema, codice, titolo, subtle))!, mondo, chiave: chiave! };
  expect(exam.impronta).toBe('3f297ea87bad');
  const ctx = { exercises: sampleWorld.esercizi, config: exam.config };
  const view = startAttempt(ctx, 'Ada Rossi', true, null, start, UA)!;
  const risposte: Closure['risposte'] = { 'ex-001': { query: 'SELECT titolo FROM libri;', esito: 'corretto' } };
  const first = reduceAttempt(view, { tipo: 'consegna', risposte }, start + 300_000, ctx);
  const saved = reduceAttempt(first, { tipo: 'scaricamento' }, start + 310_000, ctx);
  const text = (await examFile(saved.attempt, exam, ctx.exercises, location, UA, subtle))!;
  const file = JSON.parse(text);
  expect(file).toMatchObject({
    versione: 3, prova: { mondo, tema, indirizzo: `${location.origin}/#/${tema}/verifica/${codice}/Sala%20A` },
    firma: { algoritmo: 'HMAC-SHA256', valore: 'BoLV45S3oZu6GUQgqgSEPD4cOvE12Ja8xZt7sHxPwB8' },
  });
  expect(text).not.toContain(chiave);
  expect(text).not.toContain(sampleWorld.schema);
});

test('anche due consegne da 30 risposte al limite lasciano spazio al registro', async () => {
  const exercises = Array.from({ length: 30 }, (_, i) => ({
    ...sampleWorld.esercizi[0], id: `ex-${String(i + 1).padStart(3, '0')}`,
  }));
  const code = '1.f.0.n.tr.60.' + exercises.map((_, i) => i + 1).join('.');
  const exam: Exam = { ...(await identifyExam(tema, code, undefined, subtle))!, mondo };
  const ctx = { exercises, config: exam.config };
  const view = startAttempt(ctx, 'A'.repeat(200), true, null, start, UA)!;
  const query = 'à'.repeat(9999);
  expect(worldQueryFits(query)).toBe(true);
  expect(worldQueryFits(query + 'à')).toBe(false);
  expect(worldQueryFits(' '.repeat(10_001))).toBe(false);
  const risposte = Object.fromEntries(exercises.map(({ id }) => [id, { query, esito: 'errore' as const }]));
  const first = reduceAttempt(view, { tipo: 'consegna', risposte }, start + 1000, ctx);
  const unlocked = reduceAttempt(first, { tipo: 'sblocco' }, start + 2000, ctx);
  const final = reduceAttempt(unlocked, { tipo: 'consegna', risposte }, start + 10_000, ctx);
  const attempt = limitWorldLog({
    ...final.attempt,
    registro: [
      ...final.attempt.registro,
      ...Array.from({ length: 6997 }, (_, i) => ({
        tipo: 'incolla' as const, at: start + 11_000 + i, esercizio: 'ex-001', caratteri: Number.MAX_SAFE_INTEGER,
      })),
    ],
  });
  expect(attempt.registro).toHaveLength(7000);
  expect(attempt.registro.map(event => event.tipo).slice(0, 4)).toEqual(['inizio', 'consegna', 'sblocco', 'consegna']);
  const text = (await examFile(attempt, exam, exercises, location, UA, subtle))!;
  expect(Buffer.byteLength(text)).toBeLessThan(2_000_000);
  expect(JSON.parse(text).esercizi).toHaveLength(30);
});
