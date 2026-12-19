/** Caricamenti della ricorrezione, conservati soltanto mentre la pagina è aperta. */
import { examGroupKey } from './selection.ts';
import type { Theme } from '../themes/contract.ts';
import { readWorldFile, themeFromWorld, validateWorldSql } from './mondo/index.ts';
import {
  matchExam, MAX_EXAM_BYTES, MAX_REGRADING_BYTES, MAX_REGRADING_FILES,
  parseExamFile, regradeExam, type GradedExam, type ParsedExam,
} from './regrade.ts';
import { createRegradeWorker } from './regradeWorker.ts';

export type RegradeEntry = { key: string; name: string; bytes: number; parsed: ParsedExam; row?: GradedExam; llmIndex?: number };
export type RegradeError = { name: string; reason: string };

type Status = (message: string) => void;

function fileError(name: string, error: unknown): RegradeError {
  return { name, reason: error instanceof Error ? error.message : 'Impossibile leggere o correggere il file.' };
}

/** Chiave del tentativo dentro il gruppo, anche prima dell’abbinamento. */
export function regradeEntryKey({ exam, file }: ParsedExam): string {
  return JSON.stringify([examGroupKey(exam), file.studente.trim().toLocaleLowerCase('it-IT'), Date.parse(file.inizio)]);
}

/** Controlla la capacità del gruppo di lavoro prima di leggere dal disco. */
export async function collectExamFiles(files: File[], entries: RegradeEntry[], signal: AbortSignal) {
  const available = files.filter(file => file.size <= MAX_EXAM_BYTES);
  const bytes = entries.reduce((sum, entry) => sum + entry.bytes, 0) + available.reduce((sum, file) => sum + file.size, 0);
  if (entries.length + available.length > MAX_REGRADING_FILES || bytes > MAX_REGRADING_BYTES) {
    throw new Error('Puoi tenere aperti al massimo 30 file della prova, per un totale di 16 MiB. Rimuovi qualche file e riprova.');
  }
  const next = [...entries];
  const rejected: RegradeError[] = [];
  const keys = new Set(entries.map(entry => entry.key));
  for (const file of files) {
    signal.throwIfAborted();
    try {
      const parsed = await parseExamFile(file);
      const key = regradeEntryKey(parsed);
      if (keys.has(key)) throw new Error('È già presente una prova con questo nome e la stessa ora di inizio.');
      keys.add(key);
      next.push({ key, name: file.name, bytes: file.size, parsed });
    } catch (error) {
      rejected.push(fileError(file.name, error));
    }
  }
  return { entries: next, rejected };
}

/** Verifica il file del mondo e, se ci sono prove in attesa, controlla l’impronta richiesta. */
export async function loadRegradeWorld(file: File, entries: RegradeEntry[], signal: AbortSignal): Promise<Theme> {
  const parsed = await readWorldFile(file, signal);
  const pending = entries.filter(entry => !entry.row && entry.parsed.exam.mondo);
  if (pending.length && !pending.some(entry => entry.parsed.exam.tema === parsed.id)) {
    throw new Error('Il mondo caricato ha un’impronta diversa da quella richiesta.');
  }
  const result = await validateWorldSql(parsed, signal);
  if (!result.world) throw new Error(result.problems.join('\n'));
  return themeFromWorld(result.world);
}

/** Corregge in sequenza le prove abbinabili, con una sola sorgente SQLite attiva. */
export async function regradeEntries(entries: RegradeEntry[], themes: Theme[], world: Theme | undefined, signal: AbortSignal, status: Status) {
  const known = new Map(themes.map(theme => [theme.manifest.id, theme]));
  for (const { row } of entries) if (row?.exam.mondo) known.set(row.exam.tema, row.theme);
  if (world) known.set(world.manifest.id, world);

  const groups = new Map<string, RegradeEntry[]>();
  for (const entry of entries) {
    if (entry.row) continue;
    const id = entry.parsed.exam.tema;
    const group = groups.get(id) ?? [];
    group.push(entry);
    groups.set(id, group);
  }

  const next = new Map(entries.map(entry => [entry.key, entry]));
  const rejected: RegradeError[] = [];
  for (const [id, group] of groups) {
    signal.throwIfAborted();
    const theme = known.get(id);
    if (!theme && group[0].parsed.exam.mondo) continue;
    let worker: ReturnType<typeof createRegradeWorker> | undefined;
    try {
      for (const entry of group) {
        signal.throwIfAborted();
        status(`Ricorrezione (${entry.name})…`);
        try {
          if (!theme) throw new Error('Il tema della prova non è disponibile.');
          const loaded = await matchExam(entry.parsed, theme);
          worker ??= createRegradeWorker({ key: id, script: await theme.loadDatabaseScript(), boundedResult: !!loaded.exam.mondo }, signal);
          const row = await regradeExam(loaded, worker.grade);
          next.set(entry.key, { ...entry, row });
        } catch (error) {
          signal.throwIfAborted();
          rejected.push(fileError(entry.name, error));
          next.delete(entry.key);
          worker?.close();
          worker = undefined;
        }
      }
    } finally {
      worker?.close();
    }
  }
  return { entries: [...next.values()], rejected };
}
