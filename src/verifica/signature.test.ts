/** Chiave dalla password, serializzazione stabile e firma del file della prova. */
import { webcrypto } from 'node:crypto';
import { expect, test } from 'vitest';
import { deriveKey, isKey, normalizePassword, passwordLongEnough, signPayload, stableJson, verifyPayload } from './signature.ts';

const subtle = webcrypto.subtle as unknown as SubtleCrypto;
const exam = { tema: 'star-wars', codice: '2.f.50.p.f.60.3.17.42.101', titolo: 'Join e gruppi' };
const payload = {
  formato: 'sql-academy-verifica', versione: 2,
  prova: { tema: 'star-wars', codice: exam.codice, titolo: exam.titolo, impronta: 'abcdef012345', indirizzo: 'https://example.test/' },
  studente: 'Élodie D’Amico',
  ambiente: { seb: true, userAgent: 'SEB/3.7' },
  estrazione: null,
  esercizi: [{ id: 'ex-003', allaChiusura: { query: 'SELECT 1', esito: 'corretto' }, finale: null, verifiche: 0 }],
  registro: [{ tipo: 'inizio', at: '2026-12-12T09:00:00.000Z', seb: true }],
};

/** Percorsi di tutte le foglie dell’oggetto, per modificarle una alla volta. */
function leaves(value: unknown, path: (string | number)[] = []): (string | number)[][] {
  if (typeof value === 'object' && value !== null) {
    return Object.entries(value).flatMap(([key, child]) => leaves(child, [...path, Array.isArray(value) ? Number(key) : key]));
  }
  return [path];
}

function changed(path: (string | number)[]) {
  const copy = structuredClone(payload) as Record<string | number, unknown>;
  let target = copy;
  for (const step of path.slice(0, -1)) target = target[step] as Record<string | number, unknown>;
  const last = path.at(-1)!;
  const value = target[last];
  target[last] = typeof value === 'string' ? `${value}x` : typeof value === 'number' ? value + 1 : typeof value === 'boolean' ? !value : 'x';
  return copy;
}

test('la stessa password e la stessa prova danno la stessa chiave, prove diverse chiavi diverse', async () => {
  const key = await deriveKey('  password di classe ', exam, subtle);
  expect(isKey(key)).toBe(true);
  expect(await deriveKey('password di classe', exam, subtle)).toBe(key);
  expect(await deriveKey('password di classe', { ...exam, titolo: 'Altro' }, subtle)).not.toBe(key);
  expect(await deriveKey('password di classe', { ...exam, codice: '2.f.50.p.f.60.3.17.42' }, subtle)).not.toBe(key);
  expect(await deriveKey('password di classe', { ...exam, tema: 'lotr' }, subtle)).not.toBe(key);
  expect(await deriveKey('password di classE', exam, subtle)).not.toBe(key);
});

test('normalizza la password e ne controlla la lunghezza', () => {
  expect(normalizePassword(' café ')).toBe('café');
  expect(passwordLongEnough('  123456789  ')).toBe(false);
  expect(passwordLongEnough('1234567890')).toBe(true);
  expect(passwordLongEnough('éééééééééé'.normalize('NFD'))).toBe(true);
});

test('la serializzazione non dipende dall’ordine delle chiavi', () => {
  expect(stableJson({ b: 1, a: [{ d: null, c: 'x' }] })).toBe('{"a":[{"c":"x","d":null}],"b":1}');
  expect(stableJson({ a: [{ c: 'x', d: null }], b: 1 })).toBe(stableJson({ b: 1, a: [{ d: null, c: 'x' }] }));
});

test('la firma conferma il file intatto e smentisce ogni campo modificato e la password sbagliata', async () => {
  const key = await deriveKey('password di classe', exam, subtle);
  const signature = await signPayload(payload, key, subtle);
  expect(isKey(signature)).toBe(true);
  const reread = JSON.parse(JSON.stringify({ ...payload, firma: { algoritmo: 'HMAC-SHA256', valore: signature } }, null, 2));
  const { firma, ...rest } = reread;
  expect(await verifyPayload(rest, firma.valore, key, subtle)).toBe(true);
  const paths = leaves(payload);
  expect(paths.length).toBeGreaterThan(15);
  for (const path of paths) expect(await verifyPayload(changed(path), signature, key, subtle), path.join('.')).toBe(false);
  expect(await verifyPayload({ ...payload, extra: 1 }, signature, key, subtle)).toBe(false);
  const wrong = await deriveKey('password sbagliata', exam, subtle);
  expect(await verifyPayload(payload, signature, wrong, subtle)).toBe(false);
  expect(await verifyPayload(payload, 'non una firma', key, subtle)).toBe(false);
});
