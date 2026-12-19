/** Controllo completo di un mondo in una connessione SQLite privata, senza seed condivisi. */
import type { SqlJsStatic } from 'sql.js';
import { checkTheme, type CheckReport } from '../../exercises/check.ts';
import { applyPragmas, runScript } from '../../sql/core.ts';
import { SqlError, type SqlDatabase, type SqlEngine } from '../../sql/engine.ts';
import { canonicalWorld, identifyWorld, validateWorld, WorldError, type ParsedWorld } from './format.ts';
import { resultBudget } from './sqlBudget.ts';
import { inspectCatalog } from './sqlCatalog.ts';
import { dataInserts, expectedSelect, schemaDeclarations } from './sqlGrammar.ts';
import { sqlPosition } from './sqlTokens.ts';

export interface VerifiedWorld extends ParsedWorld {
  script: string;
}

export type SqlValidation = CheckReport & ({ world: VerifiedWorld } | { world?: undefined });

export type ValidationProgress =
  | { type: 'stage' | 'sql-start'; field: string }
  | { type: 'sql-end'; durationMs: number };

const failureMessage = (error: unknown) => error instanceof Error ? error.message : String(error);

/** Esegue la stessa validazione in Node e nel worker del browser. */
export async function validateSql(
  SQL: SqlJsStatic, input: ParsedWorld, post: (event: ValidationProgress) => void = () => {},
): Promise<SqlValidation> {
  const stage = (field: string) => post({ type: 'stage', field });
  let field = 'Mondo';
  try {
    stage(field);
    const data = validateWorld(input.data);
    const world = await identifyWorld(data, canonicalWorld(data));
    if (world.id !== input.id || world.impronta !== input.impronta) {
      throw new WorldError('Impronta', 'Il contenuto del mondo è cambiato dopo la lettura.');
    }

    field = 'SQLite';
    stage(field);
    const db = new SQL.Database();
    try {
      const sqlOperation = <T>(location: string, operation: () => T): T => {
        post({ type: 'sql-start', field: location });
        const started = performance.now();
        try {
          return operation();
        } finally {
          post({ type: 'sql-end', durationMs: performance.now() - started });
        }
      };
      sqlOperation(field, () => {
        applyPragmas(db);
        db.run('PRAGMA trusted_schema = OFF');
      });
      const functions = sqlOperation(field, () => runScript(db,
        'SELECT name FROM pragma_function_list WHERE builtin = 0 OR (type = \'s\' AND flags & 2048 = 0)',
        1000, resultBudget(field, true)));
      const forbidden = new Set([
        'load_extension',
        ...functions.resultSets[0].rows.map(([name]) => String(name)),
      ]);
      field = 'schema';
      stage(field);
      const tables = schemaDeclarations(data.schema, forbidden);
      field = 'dati';
      stage(field);
      const { statements, rows } = dataInserts(data.dati, tables);
      const declaredNames = new Set([...tables.values()].map(table => table.name));
      const sqlNames = new Set(tables.keys());
      const queryPositions = new Map<string, string>();
      const problems: string[] = [];
      const exercises = data.esercizi.flatMap(exercise => {
        const path = `expectedQuery (${exercise.id})`;
        for (const name of exercise.tables) {
          if (!declaredNames.has(name)) problems.push(`tables (${exercise.id}) — «${name}» non coincide con una tabella dichiarata.`);
        }
        try {
          const statement = expectedSelect(exercise.expectedQuery, path, sqlNames, forbidden);
          queryPositions.set(exercise.id, sqlPosition(exercise.expectedQuery, statement.start));
          return [{ ...exercise, expectedQuery: statement.sql }];
        } catch (error) {
          if (!(error instanceof WorldError)) throw error;
          problems.push(error.message);
          return [];
        }
      });
      if (problems.length) return { problems, warnings: [] };

      function execute(sql: string, location: string, source: string, offset: number) {
        try {
          db.run(sql);
        } catch (error) {
          throw new WorldError(location, `${sqlPosition(source, offset)} — SQLite: ${failureMessage(error)}`);
        }
      }
      for (const { name, instruction } of tables.values()) {
        const location = `schema (${name})`;
        sqlOperation(location, () => execute(instruction.sql, location, data.schema, instruction.start));
      }
      // La stessa transazione fa valere i vincoli differiti anche quando il portale apre il tema.
      const inserts = statements.length > 0;
      if (inserts) {
        sqlOperation('dati', () => {
          db.run('BEGIN');
          for (const statement of statements) execute(statement.sql, `dati (${statement.table})`, data.dati, statement.start);
          execute('COMMIT', 'dati (integrità referenziale)', data.dati, statements[0].start);
        });
      }

      const script = [
        ...[...tables.values()].map(table => table.instruction.sql),
        ...(inserts ? ['BEGIN', ...statements.map(statement => statement.sql), 'COMMIT'] : []),
      ].join(';\n') + ';';

      sqlOperation('SQLite', () => db.run('PRAGMA query_only = ON'));
      let exerciseField: string | undefined;
      let exercisePosition = '';
      let base = false;
      const totals = { bytes: 0, cells: 0 };
      const database: SqlDatabase = {
        async run(sql, options) {
          const location = exerciseField ?? field;
          const budget = resultBudget(location, exerciseField === undefined, base ? totals : undefined);
          return sqlOperation(location, () => {
            try {
              const result = runScript(db, sql, options?.maxRows ?? 10_000, budget);
              if (base) {
                totals.bytes += budget.total.bytes;
                totals.cells += budget.total.cells;
              }
              return result;
            } catch (error) {
              if (error instanceof WorldError) throw error;
              if (exerciseField) throw new SqlError(`${exercisePosition} — ${failureMessage(error)}`);
              throw new WorldError(location, failureMessage(error));
            }
          });
        },
        async export() { throw new Error('Il validatore non esporta il database.'); },
        async reset() { /* Le sonde ripristinano l’ordine e SQLite rifiuta le scritture. */ },
        async close() { /* La connessione è di proprietà del validatore. */ },
      };
      await inspectCatalog(database, data.schema, tables, rows, location => {
        field = location;
        stage(field);
      });
      field = 'Esercizi';
      stage(field);
      const engine: SqlEngine = {
        async open() { return database; },
        dispose() { /* La connessione è di proprietà del validatore. */ },
      };
      const report = await checkTheme(engine, { id: 'Mondo', script, exercises }, {
        onExercise(exercise) {
          exerciseField = `expectedQuery (${exercise.id})`;
          exercisePosition = queryPositions.get(exercise.id)!;
          base = true;
          stage(exerciseField);
        },
        onExpected() { base = false; },
        onComparison() { stage('Esercizi (confronto dei risultati)'); },
      });
      return report.problems.length ? report : { ...report, world: { ...world, script } };
    } finally {
      db.close();
    }
  } catch (error) {
    return {
      problems: [error instanceof WorldError ? error.message : `${field} — ${failureMessage(error)}`],
      warnings: [],
    };
  }
}
