import { expect, test } from 'vitest';
import type { Exercise } from '../themes/contract.ts';
import { keywordGroups } from './keywordGroups.ts';

function exercise(id: string, keywords: string[]): Exercise {
  return { id, chapter: 'una-tabella', difficulty: 'facile', keywords, title: id, prompt: id, expectedQuery: 'SELECT 1', hints: [], tables: ['t'] };
}

test('gruppi nell’ordine del libro, con le sole parole usate, senza SELECT e FROM', () => {
  const groups = keywordGroups([
    exercise('a', ['SELECT', 'FROM', 'GROUP BY', 'COUNT']),
    exercise('b', ['SELECT', 'FROM', 'WHERE', 'JOIN']),
  ]);
  expect(groups.map((g) => [g.title, g.keywords])).toEqual([
    ['Filtrare le righe', ['WHERE']],
    ['Collegare tabelle', ['JOIN']],
    ['Riassumere', ['COUNT', 'GROUP BY']],
  ]);
});

test('le parole che nessun gruppo prevede vanno in «Altre», in ordine alfabetico', () => {
  const groups = keywordGroups([exercise('a', ['WHERE', 'REPLACE', 'GLOB'])]);
  expect(groups.at(-1)).toEqual({ title: 'Altre', keywords: ['GLOB', 'REPLACE'] });
});
