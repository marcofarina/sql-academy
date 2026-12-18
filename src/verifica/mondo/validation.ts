/** Avvio e arresto del validatore dedicato e adattamento di un mondo valido al contratto Theme. */
import type { Theme } from '../../themes/contract.ts';
import { WorldError, type ParsedWorld } from './format.ts';
import type { SqlValidation, VerifiedWorld } from './validateSql.ts';
import type { SqlValidationMessage } from './worldSql.worker.ts';

let active = false;

/** Valida un mondo già letto. Una richiesta per pagina, con watchdog sul thread chiamante. */
export async function validateWorldSql(world: ParsedWorld, signal?: AbortSignal): Promise<SqlValidation> {
  const cancelled = () => new DOMException('Controllo del mondo annullato.', 'AbortError');
  if (signal?.aborted) throw cancelled();
  if (active) throw new WorldError('Mondo', 'È già in corso un controllo.');
  let worker: Worker;
  try {
    worker = new Worker(new URL('./worldSql.worker.ts', import.meta.url), { type: 'module' });
  } catch {
    throw new WorldError('Mondo', 'Non è possibile avviare il worker SQL in questo browser.');
  }
  active = true;
  return new Promise((resolve, reject) => {
    let field = 'SQLite';
    let finished = false;
    let started: number;
    let operation: ReturnType<typeof setTimeout>;
    let overall: ReturnType<typeof setTimeout>;

    function close() {
      if (finished) return;
      finished = true;
      active = false;
      clearTimeout(overall);
      clearTimeout(operation);
      signal?.removeEventListener('abort', abort);
      worker.onmessage = null;
      worker.onerror = null;
      worker.onmessageerror = null;
      worker.terminate();
    }

    function fail(error: Error) {
      close();
      reject(error);
    }

    function abort() { fail(cancelled()); }

    function timeout(seconds: number) {
      fail(new WorldError(field, `Tempo di controllo oltre ${seconds} secondi. Riprova con un mondo più piccolo.`));
    }

    overall = setTimeout(() => timeout(30), 30_000);
    signal?.addEventListener('abort', abort, { once: true });
    worker.onerror = worker.onmessageerror = () => fail(new WorldError(field, 'Il worker SQL si è interrotto.'));
    worker.onmessage = ({ data }: MessageEvent<SqlValidationMessage>) => {
      if (finished) return;
      switch (data.type) {
        case 'ready':
          started = performance.now();
          clearTimeout(overall);
          overall = setTimeout(() => timeout(15), 15_000);
          try {
            worker.postMessage(world);
          } catch {
            fail(new WorldError('Mondo', 'Impossibile trasferire il mondo al worker SQL.'));
          }
          break;
        case 'boot-error':
          fail(new WorldError(field, 'Impossibile caricare il motore SQLite.'));
          break;
        case 'stage':
          field = data.field;
          break;
        case 'sql-start':
          field = data.field;
          clearTimeout(operation);
          operation = setTimeout(() => timeout(5), 5000);
          break;
        case 'sql-end':
          clearTimeout(operation);
          if (data.durationMs > 5000) timeout(5);
          break;
        case 'result':
          if (performance.now() - started > 15_000) {
            timeout(15);
            break;
          }
          close();
          resolve(data.validation);
          break;
      }
    };
  });
}

/** Costruisce i metodi del tema sulla pagina dai dati verificati dal worker. */
export function themeFromWorld(world: VerifiedWorld): Theme {
  const { id, data, script } = world;
  return {
    manifest: {
      id, title: data.titolo, description: data.descrizione, motto: '',
      level: 'intermedio', reserved: true, icons: {},
    },
    icons: {},
    loadDatabaseScript: async () => script,
    loadSchema: async () => data.schema,
    loadData: async () => data.dati,
    loadExercises: async () => data.esercizi,
    loadTrace: async () => data.traccia,
    loadEr: async () => undefined,
    loadLogical: async () => undefined,
  };
}
