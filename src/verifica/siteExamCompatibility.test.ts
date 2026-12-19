/** Vettori dei formati pubblicati, acquisiti prima di introdurre i mondi del docente. */
import { expect, test } from 'vitest';
import { formatRoute } from '../routing/route.ts';
import type { Theme } from '../themes/contract.ts';
import { reduceAttempt, startAttempt } from './attempt.ts';
import { examFile } from './examFile.ts';
import { readExamFile } from './regrade.ts';
import { identifyExam } from './selection.ts';
import { verifyPayload } from './signature.ts';
import exercises from '../../themes/star-wars/esercizi.ts';

const subtle = crypto.subtle;
const key = 'A'.repeat(43);
const location = { origin: 'https://sql.rainbowbits.cloud', pathname: '/' };
const start = Date.UTC(2026, 0, 1);
const theme = { manifest: { id: 'star-wars' }, loadExercises: async () => exercises } as Theme;

test.each(['s', 'f', 't', 'sr', 'fr', 'tr'])('mantiene link, impronta, file e firma dei mondi del sito (%s)', async (feedback) => {
  const extracted = feedback.startsWith('t');
  const code = extracted ? `2.e.10.n.${feedback}.60.1-0-0.c6` : `2.f.10.n.${feedback}.60.1`;
  const title = feedback.startsWith('s') ? undefined : 'Sala À';
  const exam = { ...(await identifyExam('star-wars', code, title, subtle))!, chiave: key };
  const ctx = { exercises, config: exam.config };
  const view = startAttempt(ctx, 'Ada', true, extracted ? 42 : null, start, 'SEB')!;
  const risposte = Object.fromEntries(view.attempt.esercizi.map(id => [id, { query: '', esito: 'vuoto' as const }]));
  let closed = reduceAttempt(view, { tipo: 'consegna', risposte }, start + 1000, ctx);
  if (feedback.endsWith('r')) {
    closed = reduceAttempt(closed, { tipo: 'sblocco' }, start + 2000, ctx);
    closed = reduceAttempt(closed, { tipo: 'consegna', risposte }, start + 3000, ctx);
  }
  const link = formatRoute({ page: 'verifica', themeId: exam.tema, code: code + '~' + key, title });
  const json = (await examFile(closed.attempt, exam, exercises, location, 'SEB', subtle))!;
  expect({ link, impronta: exam.impronta, json }).toMatchSnapshot();
  const v2 = await readExamFile(new File([json], 'v2.json'), [theme]);
  expect(v2.version).toBe(2);
  expect(await verifyPayload(v2.payload, v2.signature!.valore, key, subtle)).toBe(true);

  const v1Exam = (await identifyExam(exam.tema, code.replace(/^2/, '1'), title, subtle))!;
  const unsigned = JSON.parse((await examFile(closed.attempt, v1Exam, exercises, location, 'SEB', subtle))!);
  unsigned.versione = 1;
  delete unsigned.firma;
  expect((await readExamFile(new File([JSON.stringify(unsigned)], 'v1.json'), [theme])).version).toBe(1);
});
