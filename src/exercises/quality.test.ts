import { expect, test } from 'vitest';
import { unstatedIds } from './quality.ts';

test('un id scritto nella consegna va bene, anche prima di un punto', () => {
  expect(unstatedIds('Frodo ha id 1. Mostra le sue tappe.', 'SELECT data FROM tappe WHERE personaggio_id = 1')).toEqual([]);
});

test('un id che la consegna non scrive è segnalato', () => {
  expect(unstatedIds('Mostra i personaggi dell’Alleanza Ribelle.', 'SELECT nome FROM personaggi WHERE fazione_id = 1')).toEqual(['1']);
});

test('alias, disuguaglianze, IN e NOT IN contano tutti, senza ripetizioni', () => {
  const sql = `
    SELECT nome FROM personaggi AS p
    WHERE p.popolo_id IN (1, 2) AND p.id <> 4 AND p.fazione_id NOT IN (7)
      AND EXISTS (SELECT 1 FROM tappe AS t WHERE t.personaggio_id = 4)`;
  expect(unstatedIds('Gli hobbit hanno id 1 e gli uomini id 2.', sql)).toEqual(['4', '7']);
});

test('un numero attaccato ad altre cifre non vale come id', () => {
  expect(unstatedIds('Nell’anno 12 o nel 3.1…', 'SELECT nome FROM pianeti WHERE settore_id = 1')).toEqual(['1']);
});

test('colonne che non sono id, stringhe e commenti sono ignorati', () => {
  const sql = `
    SELECT nome FROM personaggi -- fazione_id = 3
    WHERE membro_compagnia = 1 AND nome <> 'fazione_id = 5'`;
  expect(unstatedIds('Mostra i membri.', sql)).toEqual([]);
});
