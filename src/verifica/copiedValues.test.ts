/** Controlla l’avviso su query costruite a mano e sulle soluzioni dei temi. */
import { expect, test } from 'vitest';
import starWars from '../../themes/star-wars/esercizi.ts';
import { copiedValues } from './copiedValues.ts';

const planets = starWars[0];
const names = starWars[1];

test('segnala il filtro con ID fissi assenti dalla consegna', () => {
  expect(copiedValues(planets, 'SELECT * FROM pianeti p WHERE p.id IN (3, 7, 12)')).toEqual(['id IN (3, 7, 12)']);
  expect(copiedValues({ ...planets, prompt: 'Mostra il pianeta 3.' }, 'SELECT * FROM pianeti WHERE id = 3')).toEqual([]);
});

test('segnala i testi copiati e un risultato costruito senza FROM', () => {
  expect(copiedValues(names, "SELECT 'Tatooine', 'arido' UNION SELECT 'Hoth', 'gelido'"))
    .toContain("'Tatooine'");
  expect(copiedValues(names, 'SELECT 42 -- FROM pianeti')).toEqual(['SELECT 42 -- FROM pianeti']);
  expect(copiedValues(names, 'VALUES (42)')).toEqual(['VALUES (42)']);
});

test('distingue valori nei commenti e identificatori, filtri dichiarati e soluzioni alternative', () => {
  expect(copiedValues(planets, "SELECT p.* FROM pianeti p /* WHERE id IN (3, 7) AND nome = 'Tatooine' */")).toEqual([]);
  expect(copiedValues(names, 'WITH p AS (SELECT * FROM pianeti) SELECT nome, clima FROM p')).toEqual([]);
  expect(copiedValues({ ...names, prompt: 'Mostra il nome e il clima di Tatooine.' },
    'SELECT nome, clima FROM pianeti WHERE nome COLLATE NOCASE = \'tatooine\'')).toEqual([]);
  expect(copiedValues({ ...names, expectedQuery: "SELECT nome, clima FROM pianeti WHERE nome = 'Tatooine'" },
    "SELECT nome, clima FROM pianeti WHERE nome IN ('Tatooine')")).toEqual([]);
});

const catalogs = import.meta.glob<{ default: typeof starWars }>('../../themes/*/esercizi.ts', { eager: true });

test.each(Object.entries(catalogs))('le query attese in %s non generano avvisi', (_, { default: exercises }) => {
  const flagged = exercises.filter(exercise => copiedValues(exercise, exercise.expectedQuery).length > 0);
  expect(flagged.map(exercise => exercise.id)).toEqual([]);
});
