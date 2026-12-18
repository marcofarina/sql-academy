/** Worker a richiesta singola per SQL, esercizi e modello logico dei mondi del docente. */
import initSqlJs from 'sql.js';
import wasmUrl from 'sql.js/dist/sql-wasm-browser.wasm?url';
import type { ParsedWorld } from './format.ts';
import { validateSql, type SqlValidation, type ValidationProgress } from './validateSql.ts';

export type SqlValidationMessage = ValidationProgress
  | { type: 'ready' | 'boot-error' }
  | { type: 'result'; validation: SqlValidation };

initSqlJs({ locateFile: () => wasmUrl }).then(SQL => {
  self.addEventListener('message', async ({ data }: MessageEvent<ParsedWorld>) => {
    const validation = await validateSql(SQL, data, (event) => self.postMessage(event));
    self.postMessage({ type: 'result', validation } satisfies SqlValidationMessage);
  }, { once: true });
  self.postMessage({ type: 'ready' } satisfies SqlValidationMessage);
}, () => self.postMessage({ type: 'boot-error' } satisfies SqlValidationMessage));
