/** Controlla quando la prova mostra la tabella attesa. */
import { expect, it } from 'vitest';
import { expectedTableSeen } from './feedback.ts';

const check = (esercizio: string, esito: string) => ({ tipo: 'verifica', esercizio, esito });

it('mostra la tabella solo con la lettera t e dopo un esito diverso da corretto', () => {
  for (const esito of ['sbagliato', 'errore', 'tempo']) {
    expect(expectedTableSeen('t', [check('ex-1', esito)], 'ex-1')).toBe(true);
    expect(expectedTableSeen('s', [check('ex-1', esito)], 'ex-1')).toBe(false);
    expect(expectedTableSeen('f', [check('ex-1', esito)], 'ex-1')).toBe(false);
  }
  expect(expectedTableSeen('t', [], 'ex-1')).toBe(false);
  expect(expectedTableSeen('t', [check('ex-1', 'corretto')], 'ex-1')).toBe(false);
});

it('la tabella vista resta per quell’esercizio, anche dopo una verifica corretta, e non passa agli altri', () => {
  const events = [check('ex-1', 'sbagliato'), { tipo: 'navigazione', esercizio: 'ex-2' }, check('ex-1', 'corretto')];
  expect(expectedTableSeen('t', events, 'ex-1')).toBe(true);
  expect(expectedTableSeen('t', events, 'ex-2')).toBe(false);
});
