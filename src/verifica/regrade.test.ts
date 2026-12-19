/** Verifica i confini dei file degli studenti e il ricalcolo dei punti. */
import { webcrypto } from 'node:crypto';
import { expect, test, vi } from 'vitest';
import type { Exercise, Theme } from '../themes/contract.ts';
import { checkSignatures, csvRows, readExamFile, regradeExam, withOverrides } from './regrade.ts';
import { deriveKey, signPayload } from './signature.ts';
import { identifyExam } from './selection.ts';

const exercise = { id: 'ex-001', difficulty: 'facile', chapter: 'una-tabella', keywords: [], title: 'Uno', prompt: '', expectedQuery: 'SELECT 1', hints: [], tables: [] } as Exercise;
const theme = { manifest: { id: 'star-wars' }, loadExercises: async () => [exercise] } as unknown as Theme;
async function sample() {
  vi.stubGlobal('crypto', webcrypto);
  const exam = (await identifyExam('star-wars', '1.f.0.n.f.60.1', 'Prova', webcrypto.subtle))!;
  return { formato: 'sql-academy-verifica', versione: 1, prova: { ...exam, indirizzo: 'https://example.test/' }, ambiente: { seb: false, userAgent: 'test' }, scadenza: null, studente: 'Anna', inizio: '2026-01-01T10:00:00Z', chiusura: { at: '2026-01-01T10:10:00Z', motivo: 'consegna' }, sblocco: null, chiusuraFinale: null, estrazione: null, esercizi: [{ id: 'ex-001', difficolta: 'facile', premio: 10, allaChiusura: { query: 'SELECT 1', esito: 'corretto' }, finale: null, verifiche: 0, suggerimenti: 0 }], punteggio: { allaChiusura: 999, finale: null, massimo: 10, soglia: 60, puntiDelSei: 6 }, registro: [] };
}
const file = (data: unknown) => ({ size: 100, text: async () => JSON.stringify(data) }) as File;
test('ricorregge la query e segnala i punti falsificati', async () => {
  const loaded = await readExamFile(file(await sample()), [theme]);
  const result = await regradeExam(loaded, async () => 'corretto');
  expect(result.close[0].points).toBe(10);
  expect(result.mismatch).toBe(true);
});
test('punti parziali a una risposta sbagliata; il controllo dei punti dichiarati usa il punteggio pieno', async () => {
  const data = await sample();
  data.esercizi[0].allaChiusura.esito = 'sbagliato';
  data.punteggio.allaChiusura = 0;
  const loaded = await readExamFile(file(data), [theme]);
  const partial = { fraction: 0.8090909090909091, columns: { matched: 1, expected: 1, actual: 1 }, rows: { common: 8, expected: 10, actual: 12, truncated: false }, order: null };
  const result = await regradeExam(loaded, async () => ({ verdict: 'sbagliato', partial }));
  expect(result.close[0]).toMatchObject({ verdict: 'sbagliato', points: 8, auto: 8, partial });
  expect(result.mismatch).toBe(false);
  const changed = withOverrides(result, (phase, i) => phase === 'close' && i === 0 ? 10 : undefined);
  expect(changed.close[0]).toMatchObject({ points: 10, auto: 8 });
  expect(withOverrides(changed, () => undefined).close[0].points).toBe(8);
  expect(result.close[0].points).toBe(8);
});
test('errore, tempo e risposta vuota valgono zero', async () => {
  const loaded = await readExamFile(file(await sample()), [theme]);
  for (const verdict of ['errore', 'tempo'] as const) {
    expect((await regradeExam(loaded, async () => verdict)).close[0].points).toBe(0);
  }
  loaded.file.esercizi[0].allaChiusura.query = '  ';
  expect((await regradeExam(loaded, async () => 'corretto')).close[0]).toMatchObject({ verdict: 'vuoto', points: 0 });
});
test('rifiuta versione sconosciuta, JSON malformato ed esercizi estranei', async () => {
  const data = await sample();
  await expect(readExamFile(file({ ...data, versione: 4 }), [theme])).rejects.toThrow('versione');
  await expect(readExamFile({ size: 2, text: async () => '{' } as File, [theme])).rejects.toThrow('JSON');
  data.esercizi[0].id = 'ex-002';
  await expect(readExamFile(file(data), [theme])).rejects.toThrow('esercizi');
});
test('protegge formule e conserva separatori e virgolette nel CSV', () => {
  expect(csvRows([['=1+1', ' Anna; "B"', ' @formula']])).toBe('\ufeff"\'=1+1";" Anna; ""B""";"\' @formula"');
});

const subtle = webcrypto.subtle as unknown as SubtleCrypto;

async function signedSample(password: string) {
  vi.stubGlobal('crypto', webcrypto);
  const exam = (await identifyExam('star-wars', '2.f.0.n.f.60.1', 'Prova', webcrypto.subtle))!;
  const payload = { ...(await sample()), versione: 2, prova: { tema: exam.tema, codice: exam.codice, titolo: exam.titolo, impronta: exam.impronta, indirizzo: 'https://example.test/' } };
  const key = await deriveKey(password, exam, subtle);
  return { ...payload, firma: { algoritmo: 'HMAC-SHA256', valore: await signPayload(payload, key, subtle) } };
}

test('controlla le firme: valida, file modificato, password sbagliata, mancante, assente', async () => {
  const password = 'password di prova';
  const signed = await signedSample(password);
  const changed = structuredClone(signed);
  changed.esercizi[0].allaChiusura.query = 'SELECT 2';
  const unsigned = { ...signed, firma: null };
  const stripped: Partial<typeof signed> = structuredClone(signed);
  delete stripped.firma;
  const v1 = await sample();
  const loaded = await Promise.all([signed, changed, unsigned, stripped, v1].map(data => readExamFile(file(data), [theme])));
  expect(await checkSignatures(loaded, password, subtle)).toEqual(['valida', 'non-valida', 'mancante', 'mancante', 'assente']);
  expect(await checkSignatures(loaded, 'password sbagliata', subtle)).toEqual(['non-valida', 'non-valida', 'mancante', 'mancante', 'assente']);
  expect(await checkSignatures(loaded, '', subtle)).toEqual(['non-controllata', 'non-controllata', 'mancante', 'mancante', 'assente']);
});

test('rifiuta un file di versione 1 con il codice di una prova firmata', async () => {
  const signed = await signedSample('password di prova');
  const rest: Partial<typeof signed> = { ...signed, versione: 1 };
  delete rest.firma;
  await expect(readExamFile(file(rest), [theme])).rejects.toThrow('Identità');
});

test('rifiuta una prova ripresa se il link non permette la ripresa', async () => {
  const data = { ...(await sample()), sblocco: { at: '2026-01-01T10:20:00Z' }, chiusuraFinale: { at: '2026-01-01T10:30:00Z', motivo: 'consegna' } };
  data.esercizi[0].finale = { query: 'SELECT 1', esito: 'corretto' } as never;
  data.punteggio.finale = 10 as never;
  await expect(readExamFile(file(data), [theme])).rejects.toThrow('ripresa');
});
