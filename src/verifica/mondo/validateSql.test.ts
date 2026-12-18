/** Verifica la grammatica ammessa, il catalogo e i limiti con SQLite in Node. */
import initSqlJs, { type SqlJsStatic } from 'sql.js';
import { beforeAll, describe, expect, it } from 'vitest';
import { canonicalWorld, identifyWorld } from './format.ts';
import { sqlCases, worldWithQuery } from './sqlValidation.fixture.ts';
import { validateSql } from './validateSql.ts';
import { sampleWorld } from './world.fixture.ts';

let SQL: SqlJsStatic;
beforeAll(async () => { SQL = await initSqlJs(); });

describe('validazione SQLite del mondo', () => {
  it.each(sqlCases)('%s', async (_title, data, error) => {
    const result = await validateSql(SQL, await identifyWorld(data, canonicalWorld(data)));
    if (error) {
      expect(result.problems.join('\n')).toMatch(error);
      expect(result.world).toBeUndefined();
    } else {
      expect(result.problems).toEqual([]);
      expect(result.world?.data).toEqual(data);
    }
  });

  it('riporta avvisi e risultati duplicati, anche a colonne permutate', async () => {
    const data = worldWithQuery('SELECT titolo, id FROM libri ORDER BY id');
    data.esercizi.push({ ...data.esercizi[0], id: 'ex-002', expectedQuery: 'SELECT id, titolo FROM libri' });
    const report = await validateSql(SQL, await identifyWorld(data, canonicalWorld(data)));
    expect(report.problems).toEqual([]);
    expect(report.warnings.join('\n')).toMatch(/ORDER BY.*\nstesso|ORDER BY[\s\S]*stesso risultato atteso di ex-002/);
  });

  it('rilascia le connessioni dopo gli errori e conserva l’identità tra due caricamenti', async () => {
    const world = await identifyWorld(sampleWorld, canonicalWorld(sampleWorld));
    const changed = { ...world, data: { ...sampleWorld, titolo: 'Altro mondo' } };
    expect((await validateSql(SQL, changed)).problems[0]).toMatch(/Impronta/);
    const first = await validateSql(SQL, world);
    expect(first.world?.id).toBe(world.id);
    expect(await validateSql(SQL, world)).toEqual(first);
  });
});
