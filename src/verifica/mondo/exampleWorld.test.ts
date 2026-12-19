import { readFile } from 'node:fs/promises';
import initSqlJs from 'sql.js';
import { expect, it } from 'vitest';
import { canonicalWorld, identifyWorld, parseWorldBytes } from './format.ts';
import { validateSql } from './validateSql.ts';

it('accetta il file scaricabile di Vallechiara senza errori né avvisi', async () => {
  const file = new URL('../../../public/mondi-docente/forni-di-vallechiara.json', import.meta.url);
  const bytes = await readFile(file);
  const data = parseWorldBytes(new Uint8Array(bytes));
  const world = await identifyWorld(data, canonicalWorld(data));
  const result = await validateSql(await initSqlJs(), world);

  expect(result.problems).toEqual([]);
  expect(result.warnings).toEqual([]);
  expect(result.world?.id).toBe(world.id);
});
