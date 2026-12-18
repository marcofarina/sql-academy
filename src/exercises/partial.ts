/**
 * Punti parziali di una risposta sbagliata, per la correzione delle verifiche
 * (fase F19 del piano `verifiche-v1`). Nell’addestramento, nelle sessioni e
 * nella classifica una risposta resta giusta o sbagliata: questo modulo serve
 * solo alla pagina «Correggi le prove».
 *
 * Regola approvata da Marco il 2026-12-18, uguale per tutti gli esercizi:
 *
 * | Parte | Peso | Misura |
 * | --- | --- | --- |
 * | Esecuzione | 10% | la query gira senza errori e restituisce un risultato |
 * | Colonne | 20% | colonne in comune, misurate sulle attese e su quelle dello studente (F1) |
 * | Righe | 60% | righe in comune con le ripetizioni, misurate allo stesso modo (F1) |
 * | Ordine | 10% | righe in comune nella stessa sequenza, sulle righe in comune |
 *
 * Se la query attesa non ha un `ORDER BY` esterno, il peso dell’ordine passa
 * alle righe (70%). La F1 di due conteggi è `2 × comuni / (attese + date)`:
 * una riga o una colonna mancante pesa quanto una in più.
 *
 * Righe e ordine valgono in proporzione alle colonne attese trovate (deciso
 * con Marco il 2026-12-18, dopo il collaudo): chi restituisce una colonna su
 * sei, con le righe giuste su quella colonna, non prende i punti delle righe
 * intere. Una colonna in più si paga solo nella parte delle colonne.
 *
 * Le colonne non hanno nomi affidabili (`compare.ts` li ignora): una colonna
 * dello studente può corrispondere a una attesa solo se hanno almeno un valore
 * in comune, e fra le corrispondenze possibili si sceglie quella che dà più
 * punti per colonne e righe. Se uno dei due risultati non ha righe, le colonne
 * si contano soltanto. Le righe si confrontano solo sulle colonne
 * corrispondenti, e valgono zero se nessuna colonna corrisponde.
 *
 * Un risultato troncato a `VERIFY_MAX_ROWS` vale zero per righe e ordine.
 * Due risultati che `compareResults` giudica uguali valgono sempre 1.
 */

import type { ResultSet } from '../sql/engine.ts';
import { cellKey, compareResults, MAX_SEARCH_STEPS, type Mismatch } from './compare.ts';

/** Pesi delle parti della regola, in frazioni del totale. */
export const PARTIAL_WEIGHTS = { execution: 0.1, columns: 0.2, rows: 0.6, order: 0.1 } as const;

/** Le misure da cui nascono i punti parziali, per spiegarli al docente. */
export interface PartialScore {
  /** Da 0 a 1. */
  fraction: number;
  columns: { matched: number; expected: number; actual: number };
  /** `truncated`: il risultato dello studente supera il limite di righe confrontate. */
  rows: { common: number; expected: number; actual: number; truncated: boolean };
  /** `null` se l’ordine non conta. `inOrder`: righe in comune nella sequenza giusta. */
  order: { inOrder: number; common: number } | null;
}

/** F1 di due conteggi: 1 se entrambi sono zero. */
function f1(common: number, expected: number, actual: number): number {
  return expected + actual === 0 ? 1 : (2 * common) / (expected + actual);
}

/** Raggruppa le righe identiche, conservando molteplicità e ordine originale. */
function groupRows(cells: string[][]) {
  const groups = new Map<string, number>();
  const unique: string[][] = [];
  const counts: number[] = [];
  const indexes = cells.map(row => {
    const key = row.reduce(extend, '');
    let index = groups.get(key);
    if (index === undefined) {
      index = unique.length;
      groups.set(key, index);
      unique.push(row);
      counts.push(0);
    }
    counts[index]++;
    return index;
  });
  return { unique, counts, indexes };
}

/** Righe in comune fra due elenchi di chiavi, con le ripetizioni. */
function commonCount(expectedKeys: string[], studentKeys: string[], expectedCounts: number[], studentCounts: number[]): number {
  const remaining = new Map<string, number>();
  expectedKeys.forEach((key, index) => remaining.set(key, (remaining.get(key) ?? 0) + expectedCounts[index]));
  let common = 0;
  studentKeys.forEach((key, index) => {
    const left = remaining.get(key);
    if (!left) return;
    const matched = Math.min(left, studentCounts[index]);
    remaining.set(key, left - matched);
    common += matched;
  });
  return common;
}

/**
 * Righe in comune che compaiono nella stessa sequenza. Ogni riga dello
 * studente si abbina alla prima riga attesa uguale non ancora usata; poi si
 * cerca la sequenza crescente più lunga delle posizioni attese.
 */
function inOrderCount(expectedKeys: readonly string[], studentKeys: readonly string[]): number {
  const positions = new Map<string, number[]>();
  for (let index = expectedKeys.length - 1; index >= 0; index--) {
    const key = expectedKeys[index];
    const list = positions.get(key);
    if (list) list.push(index);
    else positions.set(key, [index]);
  }
  const sequence: number[] = [];
  for (const key of studentKeys) {
    const next = positions.get(key)?.pop();
    if (next !== undefined) sequence.push(next);
  }
  // tails[l]: la posizione finale più piccola di una sequenza crescente lunga l + 1.
  const tails: number[] = [];
  for (const value of sequence) {
    let low = 0;
    let high = tails.length;
    while (low < high) {
      const middle = (low + high) >> 1;
      if (tails[middle] < value) low = middle + 1;
      else high = middle;
    }
    tails[low] = value;
  }
  return tails.length;
}

/** Aggiunge una cella alla chiave di una riga, senza ambiguità sui confini. */
function extend(rowKey: string, cell: string): string {
  return `${rowKey}${cell.length}:${cell}`;
}

/** Frazione dei punti a partire dalle misure. */
function fractionOf(score: Omit<PartialScore, 'fraction'>): number {
  const { execution, columns, rows, order } = PARTIAL_WEIGHTS;
  const columnPart = f1(score.columns.matched, score.columns.expected, score.columns.actual);
  const coverage = score.columns.matched / score.columns.expected;
  const rowPart = score.rows.truncated ? 0 : coverage * f1(score.rows.common, score.rows.expected, score.rows.actual);
  if (!score.order) return execution + columns * columnPart + (rows + order) * rowPart;
  const orderPart = score.order.common > 0 ? coverage * (score.order.inOrder / score.order.common) : 0;
  return execution + columns * columnPart + rows * rowPart + order * orderPart;
}

/**
 * Punti parziali del risultato dello studente rispetto a quello atteso.
 * `ordered` dice se l’ordine delle righe conta (`hasOuterOrderBy`).
 */
export function partialScore(student: ResultSet, expected: ResultSet, ordered: boolean, mismatch?: Mismatch): PartialScore {
  const expectedWidth = expected.columns.length;
  const studentWidth = student.columns.length;
  const expectedHeight = expected.rows.length;
  const studentHeight = student.truncated ? student.rows.length : student.totalRows;

  if (!student.truncated && !mismatch && compareResults(student, expected, ordered) === null) {
    return {
      fraction: 1,
      columns: { matched: expectedWidth, expected: expectedWidth, actual: studentWidth },
      rows: { common: expectedHeight, expected: expectedHeight, actual: studentHeight, truncated: false },
      order: ordered ? { inOrder: expectedHeight, common: expectedHeight } : null,
    };
  }

  const expectedCells = expected.rows.map((row) => row.map(cellKey));
  const studentCells = student.rows.map((row) => row.map(cellKey));
  const anyEmpty = expectedCells.length === 0 || studentCells.length === 0;

  // Le righe in comune su più colonne non possono superare quelle in comune
  // su ciascuna singola colonna. Calcola questi limiti una volta sola.
  const columnCounts = (cells: string[][], width: number) => {
    const counts = Array.from({ length: width }, () => new Map<string, number>());
    for (const row of cells) row.forEach((cell, j) => counts[j].set(cell, (counts[j].get(cell) ?? 0) + 1));
    return counts;
  };
  const expectedCounts = columnCounts(expectedCells, expectedWidth);
  const studentCounts = columnCounts(studentCells, studentWidth);
  const overlaps = expectedCounts.map(values => studentCounts.map(given => {
    let common = 0;
    for (const [cell, count] of values) common += Math.min(count, given.get(cell) ?? 0);
    return common;
  }));
  const allExpectedBound = Math.min(...overlaps.map(row => Math.max(0, ...row)));
  const allStudentBound = Math.min(...studentCounts.map((_, j) => Math.max(0, ...overlaps.map(row => row[j]))));

  const expectedNames = expected.columns.map((name) => name.toLowerCase());
  const studentNames = student.columns.map((name) => name.toLowerCase());
  /** Candidate per la colonna attesa k: stesso nome, poi stessa posizione, poi le altre. */
  const candidates = expectedNames.map((name, k) => {
    const rank = (j: number) => (studentNames[j] === name ? 0 : j === k ? 1 : 2);
    return [...Array(studentWidth).keys()]
      .filter((j) => anyEmpty || overlaps[k][j] > 0)
      .sort((a, b) => rank(a) - rank(b) || a - b);
  });
  const expectedGroups = groupRows(expectedCells);
  const studentGroups = groupRows(studentCells);

  const { columns: columnWeight, rows: rowWeight, order: orderWeight } = PARTIAL_WEIGHTS;
  const fullRowWeight = rowWeight + (ordered ? 0 : orderWeight);
  /** Punti di colonne e righe di una corrispondenza: è ciò che la ricerca rende massimo. */
  const value = (matched: number, common: number) =>
    columnWeight * f1(matched, expectedWidth, studentWidth) +
    (student.truncated || matched === 0 ? 0 : fullRowWeight * (matched / expectedWidth) * f1(common, expectedHeight, studentHeight));

  let best = { value: -1, matched: 0, common: 0, expectedKeys: [] as string[], studentKeys: [] as string[] };
  let steps = 0;

  /**
   * Assegna alle colonne attese, da sinistra, una colonna dello studente o
   * nessuna. Aggiungere colonne può solo ridurre le righe in comune: così un
   * ramo si abbandona quando, anche abbinando tutte le colonne rimaste senza
   * perdere righe, non supererebbe la migliore corrispondenza trovata.
   */
  function search(k: number, used: boolean[], matched: number, expectedKeys: string[], studentKeys: string[]) {
    if (steps === MAX_SEARCH_STEPS) return;
    steps++;
    const common = matched === 0 || student.truncated
      ? 0 : commonCount(expectedKeys, studentKeys, expectedGroups.counts, studentGroups.counts);
    if (k === expectedWidth) {
      const current = value(matched, common);
      if (current > best.value) best = { value: current, matched, common, expectedKeys, studentKeys };
      return;
    }
    const free = used.filter((u) => !u).length;
    const reachable = matched + Math.min(expectedWidth - k, free);
    const rowBound = matched === 0 ? Math.min(expectedHeight, studentHeight) : common;
    let fullBound = rowBound;
    if (reachable === expectedWidth) fullBound = Math.min(fullBound, allExpectedBound);
    if (reachable === studentWidth) fullBound = Math.min(fullBound, allStudentBound);
    if (value(reachable, fullBound) <= best.value && value(reachable - 1, rowBound) <= best.value) return;
    for (const j of candidates[k]) {
      if (steps === MAX_SEARCH_STEPS) return;
      if (used[j]) continue;
      used[j] = true;
      search(
        k + 1,
        used,
        matched + 1,
        expectedKeys.map((key, r) => extend(key, expectedGroups.unique[r][k])),
        studentKeys.map((key, r) => extend(key, studentGroups.unique[r][j])),
      );
      used[j] = false;
    }
    search(k + 1, used, matched, expectedKeys, studentKeys);
  }

  search(0, Array<boolean>(studentWidth).fill(false), 0,
    student.truncated ? [] : Array<string>(expectedGroups.unique.length).fill(''),
    student.truncated ? [] : Array<string>(studentGroups.unique.length).fill(''));

  const common = student.truncated ? 0 : best.common;
  const measures: Omit<PartialScore, 'fraction'> = {
    columns: { matched: best.matched, expected: expectedWidth, actual: studentWidth },
    rows: { common, expected: expectedHeight, actual: studentHeight, truncated: student.truncated },
    order: ordered
      ? { inOrder: common > 0 ? inOrderCount(
        expectedGroups.indexes.map(index => best.expectedKeys[index]),
        studentGroups.indexes.map(index => best.studentKeys[index]),
      ) : 0, common }
      : null,
  };
  return { fraction: fractionOf(measures), ...measures };
}

/**
 * Punti interi di una risposta sbagliata: la frazione del premio arrotondata
 * al punto, al massimo un punto sotto il premio pieno, che spetta solo alle
 * risposte corrette.
 */
export function partialPoints(fraction: number, reward: number): number {
  return Math.max(0, Math.min(reward - 1, Math.round(fraction * reward)));
}
