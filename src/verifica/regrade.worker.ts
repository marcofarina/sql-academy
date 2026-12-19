/** Riesegue e confronta le risposte fuori dal thread della pagina del docente. */
import { createBrowserEngine } from '../sql/browser.ts';
import type { DatabaseSource } from '../sql/engine.ts';
import type { Exercise } from '../themes/contract.ts';
import { sqlDetailedGrader, type GradeDetail } from './grading.ts';

export type RegradeRequest =
  | { type: 'source'; source: DatabaseSource }
  | { type: 'answer'; exercise: Exercise; query: string };
export type RegradeResponse = { detail: GradeDetail } | { error: string };

let grade: ReturnType<typeof sqlDetailedGrader> | undefined;
self.onmessage = async ({ data }: MessageEvent<RegradeRequest>) => {
  if (data.type === 'source') {
    grade = sqlDetailedGrader(createBrowserEngine(), data.source);
    return;
  }
  try {
    if (!grade) throw new Error('Database della prova non disponibile.');
    self.postMessage({ detail: await grade(data.exercise, data.query) } satisfies RegradeResponse);
  } catch (error) {
    self.postMessage({ error: error instanceof Error ? error.message : 'Ricorrezione interrotta.' } satisfies RegradeResponse);
  }
};
