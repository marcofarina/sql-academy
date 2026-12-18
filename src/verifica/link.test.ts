import { describe, expect, it } from 'vitest';
import { decodeVerifica, encodeVerifica, readVerifica, splitVerificaLink, availability, enough, type Verifica } from './link.ts';
import type { Exercise } from '../themes/contract.ts';

const fixed: Verifica = { mode: 'f', minutes: 50, hints: 'p', feedback: 'f', threshold: 60, ids: ['ex-003', 'ex-017', 'custom-id'] };
const random: Verifica = { mode: 'e', minutes: 0, hints: 'n', feedback: 's', threshold: 55, counts: { facile: 1, medio: 0, difficile: 0 }, scope: { type: 'capitolo', chapters: ['una-tabella', 'join'] } };
const exercise = { id: 'ex-003', chapter: 'una-tabella', difficulty: 'facile', keywords: ['WHERE'] } as Exercise;
const KEY = 'A'.repeat(42) + 'E';
describe('link verifica', () => {
  it('separa la chiave dal codice di una prova firmata', () => {
    const signed: Verifica = { ...fixed, signed: true };
    const codice = encodeVerifica(signed);
    expect(codice.startsWith('2.f.')).toBe(true);
    expect(decodeVerifica(codice)).toEqual(signed);
    expect(splitVerificaLink(`${codice}~${KEY}`)).toEqual({ codice, chiave: KEY });
    expect(splitVerificaLink(encodeVerifica(fixed))).toEqual({ codice: encodeVerifica(fixed), chiave: null });
    for (const code of [codice, `${codice}~`, `${codice}~${KEY.slice(1)}`, `${codice}~${'A'.repeat(42)}B`, `${encodeVerifica(fixed)}~${KEY}`, `${codice}~${KEY}~${KEY}`]) {
      expect(splitVerificaLink(code)).toBeUndefined();
    }
  });
  it('conserva le configurazioni e accetta un punto finale', () => {
    for (const config of [fixed, random]) expect(decodeVerifica(`${encodeVerifica(config)}.`)).toEqual(config);
    const keywords: Verifica = { ...random, mode: 'e', counts: { facile: 0, medio: 5, difficile: 5 }, scope: { type: 'parola-chiave', keywords: ['GROUP BY', 'HAVING'] } };
    expect(decodeVerifica(encodeVerifica(keywords))).toEqual(keywords);
    expect(decodeVerifica('1.e.30.t.f.60.0-5-5.kgroup_by,having')).toMatchObject({ scope: keywords.scope });
  });
  it('rifiuta versioni, limiti, ripetizioni e campi malformati', () => {
    for (const code of ['3.f.0.n.s.60.1', '1.f.0.n.s.60.1~x', '1.f.01.n.s.60.1', '1.f.241.n.s.60.1', '1.f.0.n.s.0.1', '1.f.0.n.s.60.1.1', '1.e.0.n.s.60.0-0-0.c6', '1.e.0.n.s.60.30-1-0.c6', '1.e.0.n.s.60.1-0-0.c76', '1.e.0.n.s.60.1-0-0.k||', '1.e.0.n.s.60.1-0-0.kselect', '1.f.0.n.s.60.1.001', '1.e.0.n.s.60.01-0-0.c6', '1.e.0.n.s.60.1-0-0.c66', '1.e.0.n.s.60.1-0-0.kwhere,where', '1.f.0.n.s.60.' + Array.from({ length: 31 }, (_, i) => i + 1).join('.'), '1.f.0.n.s.60.1.extra.'.repeat(50)]) expect(decodeVerifica(code)).toBeUndefined();
  });
  it('conta gli esercizi mancanti e verifica la disponibilità', () => {
    expect(readVerifica(encodeVerifica(fixed), '  Prova  ', [exercise])).toMatchObject({ ok: true, missing: 2, title: 'Prova' });
    expect(readVerifica(encodeVerifica(fixed), undefined, [])).toEqual({ ok: false, reason: 'vuota' });
    if (random.mode !== 'e') throw Error();
    expect(availability([exercise], random.scope).facile).toBe(1);
    expect(enough([exercise], random)).toBe(true);
    expect(enough([], random)).toBe(false);
    const keywords = { type: 'parola-chiave' as const, keywords: ['WHERE'] };
    expect(availability([exercise], keywords).facile).toBe(1);
    expect(availability([exercise], { type: 'parola-chiave', keywords: ['JOIN'] }).facile).toBe(0);
  });
});

it('la ripresa dopo la consegna è una r dopo la lettera dell’esito', () => {
  const base: Verifica = { mode: 'f', ids: ['ex-001'], minutes: 0, hints: 'n', feedback: 'f', threshold: 60 };
  expect(encodeVerifica(base)).toBe('1.f.0.n.f.60.1');
  expect(encodeVerifica({ ...base, resume: true })).toBe('1.f.0.n.fr.60.1');
  expect(decodeVerifica('1.f.0.n.sr.60.1')).toEqual({ ...base, feedback: 's', resume: true });
  expect(decodeVerifica('1.f.0.n.f.60.1')?.resume).toBeUndefined();
  expect(decodeVerifica('1.f.0.n.rr.60.1')).toBeUndefined();
});

it.each(['s', 'f', 't', 'sr', 'fr', 'tr'])('legge e riscrive il codice con esito %s', (feedback) => {
  for (const version of [1, 2]) {
    const code = `${version}.f.0.n.${feedback}.60.1`;
    const config = decodeVerifica(code);
    expect(config).toMatchObject({ feedback: feedback[0] });
    expect(config?.resume).toBe(feedback.endsWith('r') ? true : undefined);
    expect(config?.signed).toBe(version === 2 ? true : undefined);
    expect(encodeVerifica(config!)).toBe(code);
  }
});

it.each(['T', 'tt', 'trr', 'rt', 'st', 'x', ''])('rifiuta il campo esito %s', (feedback) => {
  expect(decodeVerifica(`1.f.0.n.${feedback}.60.1`)).toBeUndefined();
});
