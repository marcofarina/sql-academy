/** Isola SQLite e il confronto con un watchdog esterno, anche per i punti parziali. */
import type { DatabaseSource } from '../sql/engine.ts';
import type { Exercise } from '../themes/contract.ts';
import type { GradeDetail } from './grading.ts';
import type { RegradeRequest, RegradeResponse } from './regrade.worker.ts';

/** Crea un correttore per una sorgente e lo libera dopo il gruppo o all’annullamento. */
export function createRegradeWorker(source: DatabaseSource, signal: AbortSignal) {
  signal.throwIfAborted();
  const worker = new Worker(new URL('./regrade.worker.ts', import.meta.url), { type: 'module' });
  let fail: ((reason: unknown) => void) | undefined;

  function close() {
    signal.removeEventListener('abort', abort);
    worker.terminate();
  }

  function abort() {
    close();
    fail?.(signal.reason);
  }

  signal.addEventListener('abort', abort, { once: true });
  worker.postMessage({ type: 'source', source } satisfies RegradeRequest);

  function grade(exercise: Exercise, query: string): Promise<GradeDetail> {
    signal.throwIfAborted();
    return new Promise((resolve, reject) => {
      // Include l’avvio di SQLite, il suo watchdog per istruzione e il confronto.
      const timer = setTimeout(() => {
        close();
        fail?.(new Error('Tempo di ricorrezione superato.'));
      }, 50_000);
      const done = () => {
        clearTimeout(timer);
        fail = undefined;
      };
      fail = reason => {
        done();
        reject(reason);
      };
      worker.onerror = worker.onmessageerror = () => fail?.(new Error('Il worker di ricorrezione si è interrotto.'));
      worker.onmessage = ({ data }: MessageEvent<RegradeResponse>) => {
        done();
        if ('error' in data) reject(new Error(data.error));
        else resolve(data.detail);
      };
      worker.postMessage({ type: 'answer', exercise, query } satisfies RegradeRequest);
    });
  }

  return { grade, close };
}
