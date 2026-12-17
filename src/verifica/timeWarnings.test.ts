/** Avvisi sugli orari dei file: un caso per avviso, nessuno per un file coerente. */
import { expect, test } from 'vitest';
import type { ExamFileData } from './regrade.ts';
import { timeWarnings } from './timeWarnings.ts';

const T = (minutes: number) => new Date(Date.UTC(2026, 11, 12, 9, minutes)).toISOString();
const now = Date.UTC(2026, 11, 12, 12, 0);

function file(changes: Partial<ExamFileData> = {}): ExamFileData {
  return {
    studente: 'Anna', inizio: T(0), scadenza: T(50),
    chiusura: { at: T(48), motivo: 'consegna' }, sblocco: null, chiusuraFinale: null,
    esercizi: [], estrazione: null,
    punteggio: { allaChiusura: 0, finale: null, massimo: 10, soglia: 60, puntiDelSei: 6 },
    registro: [
      { tipo: 'inizio', at: T(0) }, { tipo: 'uscita', at: T(10), durata: 5 },
      { tipo: 'consegna', at: T(48) }, { tipo: 'scaricamento', at: T(49) },
    ],
    ...changes,
  };
}
const one = (data: ExamFileData, minutes = 50) => timeWarnings([{ file: data, minutes, impronta: 'a' }], now)[0];

test('un file coerente non ha avvisi, anche con sblocco e ricarica dopo la scadenza', () => {
  expect(one(file())).toEqual([]);
  expect(one(file({ scadenza: null }), 0)).toEqual([]);
  expect(one(file({
    sblocco: { at: T(55) }, chiusuraFinale: { at: T(70), motivo: 'consegna' },
    registro: [{ tipo: 'inizio', at: T(0) }, { tipo: 'consegna', at: T(48) }, { tipo: 'sblocco', at: T(55) }, { tipo: 'consegna', at: T(70) }],
  }))).toEqual([]);
  expect(one(file({
    chiusura: { at: T(50), motivo: 'scadenza' },
    registro: [{ tipo: 'inizio', at: T(0) }, { tipo: 'ricarica', at: T(90), durata: 60 }, { tipo: 'scadenza', at: T(50) }],
  }))).toEqual([]);
});

test('segnala chiusura prima dell’inizio ed eventi fuori ordine', () => {
  expect(one(file({ chiusura: { at: T(-5), motivo: 'consegna' } }))).toContain('ordine');
  expect(one(file({ registro: [{ tipo: 'inizio', at: T(0) }, { tipo: 'aiuto', at: T(20) }, { tipo: 'aiuto', at: T(10) }, { tipo: 'consegna', at: T(48) }] }))).toEqual(['ordine']);
});

test('segnala orari nel futuro oltre cinque minuti', () => {
  const late = new Date(now + 6 * 60_000).toISOString();
  expect(one(file({ chiusura: { at: late, motivo: 'consegna' } }), 0)).toContain('futuro');
  expect(one(file(), 50)).not.toContain('futuro');
});

test('segnala la durata oltre il tempo e la scadenza non coerente', () => {
  expect(one(file({ chiusura: { at: T(53), motivo: 'consegna' }, registro: [{ tipo: 'inizio', at: T(0) }, { tipo: 'consegna', at: T(53) }] }))).toEqual(['durata']);
  expect(one(file({ chiusura: { at: T(51), motivo: 'consegna' }, registro: [{ tipo: 'inizio', at: T(0) }, { tipo: 'consegna', at: T(51) }] }))).toEqual([]);
  expect(one(file({ scadenza: T(80) }))).toEqual(['durata']);
  expect(one(file(), 30)).toContain('durata');
});

test('segnala un inizio lontano dalla mediana solo con almeno tre file', () => {
  const shifted = (days: number) => {
    const at = (s: string) => new Date(Date.parse(s) - days * 86_400_000).toISOString();
    const base = file();
    return file({ inizio: at(base.inizio), scadenza: at(base.scadenza!), chiusura: { ...base.chiusura, at: at(base.chiusura.at) }, registro: base.registro.map(e => ({ ...e, at: at(e.at) })) });
  };
  const items = [file(), file(), shifted(1)].map(f => ({ file: f, minutes: 50, impronta: 'a' }));
  expect(timeWarnings(items, now)).toEqual([[], [], ['lontano']]);
  expect(timeWarnings(items.slice(1), now)).toEqual([[], []]);
  expect(timeWarnings([...items.slice(0, 2), { ...items[2], impronta: 'b' }], now)).toEqual([[], [], []]);
});

test('segnala il registro incoerente con inizio e chiusura', () => {
  expect(one(file({ registro: [{ tipo: 'uscita', at: T(1) }, { tipo: 'consegna', at: T(48) }] }))).toEqual(['registro']);
  expect(one(file({ registro: [{ tipo: 'inizio', at: T(1) }, { tipo: 'consegna', at: T(48) }] }))).toEqual(['registro']);
  expect(one(file({ registro: [{ tipo: 'inizio', at: T(0) }, { tipo: 'consegna', at: T(48) }, { tipo: 'aiuto', at: T(49) }] }))).toEqual(['registro']);
});
