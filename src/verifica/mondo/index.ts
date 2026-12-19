/** Ingresso della F02 per i file e i link dei mondi del docente. */
import { checkWorldExam, formatWorldHash, splitWorldHash, worldExamSuffix, type WorldExamCode } from './examLink.ts';
import { checkWorldSize, WorldError, type ParsedWorld } from './format.ts';
import type { WorldRequest, WorldResponse } from './protocol.ts';
import type { Verifica } from '../link.ts';

const TIMEOUT_MS = 5000;

export { WorldError, selectableKeyword } from './format.ts';
export type { ParsedWorld, WorldData } from './format.ts';

function cancelled(): DOMException {
  return new DOMException('Lettura del mondo annullata.', 'AbortError');
}

async function runWorker(request: WorldRequest, signal?: AbortSignal): Promise<Exclude<WorldResponse, { type: 'error' }>> {
  if (signal?.aborted) throw cancelled();
  let worker: Worker;
  try {
    worker = new Worker(new URL('./world.worker.ts', import.meta.url), { type: 'module' });
  } catch {
    throw new WorldError('Mondo', 'Non è possibile avviare il worker in questo browser.');
  }
  return new Promise((resolve, reject) => {
    function close() {
      clearTimeout(timer);
      signal?.removeEventListener('abort', abort);
      worker.terminate();
    }

    function fail(error: Error) {
      close();
      reject(error);
    }

    function abort() {
      fail(cancelled());
    }

    const timer = setTimeout(() => fail(new WorldError('Mondo', 'Il tempo di elaborazione ha superato 5 secondi.')), TIMEOUT_MS);
    signal?.addEventListener('abort', abort, { once: true });
    worker.onmessage = ({ data }: MessageEvent<WorldResponse>) => {
      if (data.type === 'error') {
        fail(new WorldError(data.field, data.detail));
        return;
      }
      close();
      resolve(data);
    };
    worker.onerror = event => {
      event.preventDefault();
      fail(new WorldError('Mondo', 'Errore nel worker durante l’elaborazione.'));
    };
    worker.onmessageerror = () => fail(new WorldError('Mondo', 'Risposta del worker illeggibile.'));
    try {
      worker.postMessage(request);
    } catch {
      fail(new WorldError('Mondo', 'Invio dei dati al worker non riuscito.'));
    }
  });
}

/** Legge un file locale entro il limite, con annullamento e watchdog. */
export async function readWorldFile(file: Blob, signal?: AbortSignal): Promise<ParsedWorld> {
  checkWorldSize(file.size, 'File mondo');
  const result = await runWorker({ type: 'file', file }, signal);
  if (result.type !== 'world') throw new WorldError('Mondo', 'Risposta del worker inattesa.');
  return result.world;
}

/** Legge il link dopo il controllo di Safe Exam Browser. Il mondo richiede ancora F08. */
export async function readWorldLink(hash: string, signal?: AbortSignal): Promise<WorldExamCode & { world: ParsedWorld }> {
  const { segment, ...exam } = splitWorldHash(hash);
  const result = await runWorker({ type: 'decode', segment }, signal);
  if (result.type !== 'world') throw new WorldError('Mondo', 'Risposta del worker inattesa.');
  checkWorldExam(exam.config, result.world.data.esercizi);
  return { ...exam, world: result.world };
}

/** Codifica il mondo e la selezione in un hash da usare nella configurazione SEB. */
export async function createWorldLink(
  world: ParsedWorld, config: Verifica, options: { title?: string; key?: string; signal?: AbortSignal } = {},
): Promise<string> {
  const suffix = worldExamSuffix(config, world.data.esercizi, options.title, options.key);
  const segment = await compressWorld(world, options.signal);
  return formatWorldHash(segment, suffix);
}

/** Comprime una volta il mondo da riusare mentre il docente configura la prova. */
export async function compressWorld(world: ParsedWorld, signal?: AbortSignal): Promise<string> {
  const result = await runWorker({ type: 'encode', world }, signal);
  if (result.type !== 'segment') throw new WorldError('Mondo', 'Risposta del worker inattesa.');
  return result.segment;
}

export { themeFromWorld, validateWorldSql } from './validation.ts';
export type { SqlValidation, VerifiedWorld } from './validateSql.ts';
