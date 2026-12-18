import { expect, test } from 'vitest';
import type { ResultSet, SqlValue } from '../sql/engine.ts';
import { partialPoints, partialScore } from './partial.ts';

// Valori attesi ricavati eseguendo il modulo il 2026-12-18 e controllati con la regola in testa a partial.ts.

function set(columns: string[], rows: SqlValue[][], truncated = false): ResultSet {
  return { columns, rows, totalRows: rows.length, truncated };
}

/** n righe (id, nome, gruppo) a partire da `from`. */
function rows(n: number, from = 1): SqlValue[][] {
  return Array.from({ length: n }, (_, i) => [from + i, `p${from + i}`, (from + i) % 3]);
}

const expected = set(['id', 'nome', 'g'], rows(10));
const points = (fraction: number) => [10, 20, 30].map((reward) => partialPoints(fraction, reward));

test('risultati uguali valgono 1', () => {
  const score = partialScore(set(['a', 'b', 'c'], rows(10)), expected, true);
  expect(score.fraction).toBe(1);
  expect(score.order).toEqual({ inOrder: 10, common: 10 });
});

test('esempio del piano: dieci righe attese, dodici date, otto giuste', () => {
  const student = set(['id', 'nome', 'g'], [...rows(8), [101, 'x', 0], [102, 'y', 1], [103, 'z', 2], [104, 'w', 0]]);
  const score = partialScore(student, expected, false);
  expect(score.columns).toEqual({ matched: 3, expected: 3, actual: 3 });
  expect(score.rows).toEqual({ common: 8, expected: 10, actual: 12, truncated: false });
  expect(score.order).toBeNull();
  expect(score.fraction).toBeCloseTo(0.80909, 5);
  expect(points(score.fraction)).toEqual([8, 16, 24]);

  const ordered = partialScore(student, expected, true);
  expect(ordered.order).toEqual({ inOrder: 8, common: 8 });
  expect(ordered.fraction).toBeCloseTo(0.83636, 5);
});

test('una colonna in più', () => {
  const score = partialScore(set(['id', 'nome', 'g', 'extra'], rows(10).map((r) => [...r, 'k'])), expected, false);
  expect(score.columns).toEqual({ matched: 3, expected: 3, actual: 4 });
  expect(score.rows.common).toBe(10);
  expect(score.fraction).toBeCloseTo(0.97143, 5);
  expect(points(score.fraction)).toEqual([9, 19, 29]);
});

test('una colonna in meno', () => {
  const score = partialScore(set(['id', 'nome'], rows(10).map((r) => r.slice(0, 2))), expected, false);
  expect(score.columns).toEqual({ matched: 2, expected: 3, actual: 2 });
  expect(score.rows.common).toBe(10);
  // Le righe valgono per due terzi: mancano le colonne di un terzo.
  expect(score.fraction).toBeCloseTo(0.72667, 5);
  expect(points(score.fraction)).toEqual([7, 15, 22]);
});

test('una colonna su sei, con le righe giuste su quella colonna, non prende i punti delle righe intere', () => {
  const full = Array.from({ length: 16 }, (_, i) => [i, `p${i}`, `c${i}`, `t${i}`, i * 10, `s${i}`]);
  const wanted = set(['id', 'nome', 'clima', 'terreno', 'popolazione', 'settore'], full);
  const score = partialScore(set(['nome'], full.map((r) => [r[1]])), wanted, false);
  expect(score.columns).toEqual({ matched: 1, expected: 6, actual: 1 });
  expect(score.rows.common).toBe(16);
  expect(score.fraction).toBeCloseTo(0.27381, 5);
  expect(partialPoints(score.fraction, 10)).toBe(3);
});

test('colonne in ordine diverso si abbinano per valori', () => {
  const student = set(['g', 'id', 'nome'], rows(8).map(([id, nome, g]) => [g, id, nome]));
  const score = partialScore(student, expected, false);
  expect(score.columns.matched).toBe(3);
  expect(score.rows).toEqual({ common: 8, expected: 10, actual: 8, truncated: false });
  expect(score.fraction).toBeCloseTo(0.92222, 5);
});

test('ordine richiesto: righe giuste in ordine inverso', () => {
  const score = partialScore(set(['id', 'nome', 'g'], [...rows(10)].reverse()), expected, true);
  expect(score.order).toEqual({ inOrder: 1, common: 10 });
  expect(score.fraction).toBeCloseTo(0.91, 5);
  expect(points(score.fraction)).toEqual([9, 18, 27]);
});

test('ordine non richiesto: le stesse righe in ordine inverso valgono 1', () => {
  expect(partialScore(set(['id', 'nome', 'g'], [...rows(10)].reverse()), expected, false).fraction).toBe(1);
});

test('righe duplicate contano come righe in più', () => {
  const score = partialScore(set(['id', 'nome', 'g'], [...rows(10), ...rows(2)]), expected, false);
  expect(score.rows).toEqual({ common: 10, expected: 10, actual: 12, truncated: false });
  expect(score.fraction).toBeCloseTo(0.93636, 5);
});

test('NULL è diverso da 0', () => {
  const score = partialScore(set(['a'], [[null], [1]]), set(['a'], [[0], [1]]), false);
  expect(score.rows.common).toBe(1);
  expect(score.fraction).toBeCloseTo(0.65, 5);
});

test('risultato vuoto dello studente: le colonne si contano soltanto', () => {
  const score = partialScore(set(['id', 'nome', 'g'], []), expected, false);
  expect(score.columns.matched).toBe(3);
  expect(score.rows.common).toBe(0);
  expect(score.fraction).toBeCloseTo(0.3, 5);
  expect(points(score.fraction)).toEqual([3, 6, 9]);
});

test('risultato atteso vuoto e righe in più dello studente', () => {
  const score = partialScore(set(['id', 'nome', 'g'], rows(3)), set(['id', 'nome', 'g'], []), false);
  expect(score.columns.matched).toBe(3);
  expect(score.rows).toEqual({ common: 0, expected: 0, actual: 3, truncated: false });
  expect(score.fraction).toBeCloseTo(0.3, 5);
});

test('due risultati vuoti con una colonna in più', () => {
  const score = partialScore(set(['a', 'b'], []), set(['a'], []), false);
  expect(score.columns).toEqual({ matched: 1, expected: 1, actual: 2 });
  expect(score.fraction).toBeCloseTo(0.1 + 0.2 * (2 / 3) + 0.7, 5);
});

test('un risultato troncato vale zero per righe e ordine', () => {
  const score = partialScore(set(['id', 'nome', 'g'], rows(10), true), expected, true);
  expect(score.rows.truncated).toBe(true);
  expect(score.rows.common).toBe(0);
  expect(score.order).toEqual({ inOrder: 0, common: 0 });
  expect(score.fraction).toBeCloseTo(0.3, 5);
});

test('nessun valore in comune: resta solo l’esecuzione', () => {
  const score = partialScore(set(['x'], [['zzz']]), expected, false);
  expect(score.columns.matched).toBe(0);
  expect(score.rows.common).toBe(0);
  expect(score.fraction).toBeCloseTo(0.1, 5);
  expect(points(score.fraction)).toEqual([1, 2, 3]);
});

test('una colonna con gli stessi valori ma una costante al posto di un’altra non dà righe gratis', () => {
  // Lo studente restituisce i nomi giusti e un valore fisso: le righe valgono solo sulla colonna dei nomi.
  const student = set(['nome', 'k'], rows(10).map(([, nome]) => [nome, 'fisso']));
  const score = partialScore(student, set(['nome', 'g'], rows(10).map(([, nome, g]) => [nome, g])), false);
  expect(score.columns.matched).toBe(1);
  expect(score.rows.common).toBe(10);
});

test('i punti di una risposta sbagliata restano sotto il premio pieno', () => {
  expect(partialPoints(0.99, 10)).toBe(9);
  expect(partialPoints(0.97143, 30)).toBe(29);
  expect(partialPoints(0, 20)).toBe(0);
});
