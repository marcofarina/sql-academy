/** Consegna, aiuti ed editor SQL della verifica. */
import { useEffect, useRef, useState } from 'react';
import { verifyAnswer } from '../exercises/verify.ts';
import { Icon } from '../icons/Icon.tsx';
import { REWARD } from '../points/points.ts';
import { ResultTable } from '../sandbox/ResultsView.tsx';
import { SchemaPanel } from '../sandbox/SchemaPanel.tsx';
import { SqlEditor } from '../sandbox/SqlEditor.tsx';
import { SqlErrorNotice } from '../sandbox/SqlErrorNotice.tsx';
import type { TableInfo } from '../sandbox/session.ts';
import { SqlError, SqlTimeoutError, type DatabaseSource, type ResultSet, type SqlEngine } from '../sql/engine.ts';
import type { Exercise } from '../themes/contract.ts';
import { DIFFICULTY_LABEL } from '../training/exercises.ts';
import { HINT_LABEL, answerStatus } from './examLabels.ts';
import { Ticks } from './ui.tsx';
import type { Answer } from './attempt.ts';
import { examVerdict } from './grading.ts';
import type { Verifica } from './link.ts';
import { worldQueryFits } from './mondo/attemptLimits.ts';
import type { useExam } from './useExam.ts';

const LIMIT = 200;

type Output = { result: ResultSet | null } | { sqlError: string } | { message: string };

const VERIFIED_ICON = {
  corretto: 'circle-check', sbagliato: 'circle-xmark', errore: 'circle-xmark', tempo: 'circle-xmark', modifica: 'triangle-exclamation',
} as const;

const VERIFIED_MESSAGE = {
  corretto: 'Verificata. Risposta corretta.',
  sbagliato: 'Verificata. Risposta sbagliata. Puoi correggerla e verificare di nuovo.',
  errore: 'La verifica ha rilevato un errore SQL. Correggi la query e riprova.',
  tempo: 'La verifica ha interrotto la query perché non terminava. Puoi modificarla e riprovare.',
  modifica: 'Hai modificato la risposta dopo la verifica. Conta la query che lasci nell’editor.',
};

async function runQuery(sql: SqlEngine, source: DatabaseSource, query: string): Promise<ResultSet | null> {
  const db = await sql.open(source);
  try {
    return (await db.run(query, { maxRows: LIMIT, boundedResult: source.boundedResult })).resultSets.at(-1) ?? null;
  } finally {
    await db.close();
  }
}

function preview(result: ResultSet): ResultSet {
  return { ...result, rows: result.rows.slice(0, LIMIT), truncated: result.truncated || result.rows.length > LIMIT };
}

/** Il controllo degli aiuti e degli esiti appartiene solo al tentativo della prova. */
export function ExamWorkspace({ exercise, answer, index, ids, config, source, sql, tables, databaseReady, showExpected, dispatch }: {
  exercise: Exercise; answer: Readonly<Answer>; index: number; ids: string[]; config: Verifica;
  source: DatabaseSource; sql: SqlEngine; tables: TableInfo[] | undefined; databaseReady: boolean; showExpected: boolean;
  dispatch: ReturnType<typeof useExam>['dispatch'];
}) {
  const [output, setOutput] = useState<Output>();
  const [expectedResult, setExpectedResult] = useState<ResultSet | null>();
  const [busy, setBusy] = useState(false);
  const working = useRef(false);
  const draft = useRef(answer.query);
  const status = answerStatus(answer);
  const hintLimit = config.hints === 'p' ? Math.min(1, exercise.hints.length) : exercise.hints.length;
  const hints = exercise.hints.slice(0, answer.suggerimenti);
  const canRun = databaseReady && !busy && answer.query.trim() !== '';

  useEffect(() => {
    if (!databaseReady || !showExpected || expectedResult !== undefined) return;
    let active = true;
    void runQuery(sql, source, exercise.expectedQuery).then(
      (result) => { if (active) setExpectedResult(result); },
      () => { if (active) setExpectedResult(null); },
    );
    return () => { active = false; };
  }, [databaseReady, exercise.expectedQuery, expectedResult, showExpected, source, sql]);

  async function perform(verify: boolean) {
    if (!databaseReady || working.current || !draft.current.trim()) return;
    working.current = true;
    setBusy(true);
    const query = draft.current;
    try {
      if (verify) {
        const { verdict, student, expected } = await verifyAnswer(sql, source, exercise.expectedQuery, query);
        if (config.feedback === 't' && (showExpected || verdict.kind !== 'correct')) setExpectedResult(preview(expected));
        dispatch({ tipo: 'verifica', esercizio: exercise.id, query, esito: examVerdict(verdict) });
        setOutput(verdict.kind === 'error' ? { sqlError: verdict.message } : { result: student && preview(student) });
      } else {
        setOutput({ result: await runQuery(sql, source, query) });
      }
    } catch (error) {
      if (error instanceof SqlError) setOutput({ sqlError: error.message });
      else if (error instanceof SqlTimeoutError) setOutput({ message: error.message });
      else setOutput({ message: 'La query non è stata eseguita. Riprova.' });
    } finally {
      working.current = false;
      setBusy(false);
    }
  }

  const involved = (tables ?? EMPTY_TABLES).filter((table) => exercise.tables.includes(table.name));

  return (
    <div className="exam-workspace">
      <article className="exam-brief">
        <p className="exam-kicker">Esercizio {index + 1} di {ids.length} · <Ticks difficulty={exercise.difficulty} /> {DIFFICULTY_LABEL[exercise.difficulty].toLowerCase()} · {REWARD[exercise.difficulty]} punti</p>
        <h2>{exercise.title}</h2>
        <p className="exam-prompt">{exercise.prompt}</p>
        {/* Come nell’addestramento: le tabelle che servono, con colonne e vincoli. */}
        {involved.length > 0 && <div className="exam-tables"><SchemaPanel tables={involved} /></div>}
        {status in VERIFIED_MESSAGE && (
          <p role="status" className="v-callout" data-tone={status === 'corretto' ? 'success' : status === 'modifica' ? 'warning' : 'error'}>
            <Icon name={VERIFIED_ICON[status as keyof typeof VERIFIED_ICON]} />
            <span>{VERIFIED_MESSAGE[status as keyof typeof VERIFIED_MESSAGE]}</span>
          </p>
        )}
        {config.hints !== 'n' && (
          <section className="exam-hints" aria-label="Aiuti">
            <h3>Suggerimenti · {HINT_LABEL[config.hints].toLowerCase()}, senza costo</h3>
            {hints.map((hint, i) => <p className="exam-hint" key={i}>{hint}</p>)}
            {answer.suggerimenti < hintLimit && (
              <button type="button" className="v-secondary" onClick={() => dispatch({ tipo: 'aiuto', esercizio: exercise.id })}>
                <Icon name="lightbulb" /> Mostra il suggerimento{hintLimit > 1 ? ` ${answer.suggerimenti + 1} di ${hintLimit}` : ''}
              </button>
            )}
            {hintLimit > 0 ? <p>Nel riepilogo viene mostrato quali suggerimenti hai aperto.</p> : <p>Questo esercizio non ha suggerimenti.</p>}
          </section>
        )}
      </article>
      <section className="exam-work" aria-label="Risposta SQL">
        <SqlEditor acceptValue={source.boundedResult ? worldQueryFits : undefined} initialValue={answer.query} tables={tables ?? EMPTY_TABLES} label="La tua risposta"
          onChange={(query) => {
            draft.current = query;
            dispatch({ tipo: 'query', esercizio: exercise.id, query });
          }}
          onPaste={(caratteri) => dispatch({ tipo: 'incolla', esercizio: exercise.id, caratteri })}
          onRun={() => void perform(false)} />
        {source.boundedResult && <p className="v-note">Ogni risposta può contenere fino a 10.000 caratteri e fino a 20 kB nel file della prova.</p>}
        <div className="exam-editor-actions">
          <button type="button" className="primary" onClick={() => void perform(false)} disabled={!canRun}><Icon name="circle-play" /> Esegui</button>
          {config.feedback !== 'f' && (
            <button type="button" className="v-secondary" onClick={() => void perform(true)} disabled={!canRun}><Icon name="circle-check" /> Verifica</button>
          )}
          {answer.query && <span className="exam-saved">Salvata in questo browser</span>}
          <div className="exam-step-actions">
            {index > 0 && <button type="button" className="v-secondary" onClick={() => dispatch({ tipo: 'navigazione', esercizio: ids[index - 1] })}><Icon name="circle-arrow-left" /> Precedente</button>}
            {index + 1 < ids.length && <button type="button" className="v-secondary" onClick={() => dispatch({ tipo: 'navigazione', esercizio: ids[index + 1] })}>Successivo <Icon name="circle-arrow-right" /></button>}
          </div>
        </div>
        <div className="v-group exam-result" aria-live="polite">
          {busy ? <p>Esecuzione…</p> : !output ? <p>Esegui la query per vedere il risultato.</p>
            : 'sqlError' in output ? <SqlErrorNotice message={output.sqlError} tables={tables ?? EMPTY_TABLES} />
            : 'message' in output ? <p className="v-callout" data-tone="error"><Icon name="circle-xmark" /><span>{output.message}</span></p>
            : output.result ? <>
              <p className="exam-result-head">{config.feedback === 'f' ? 'L’esito comparirà alla fine.' : 'Premi «Verifica» per controllare la risposta.'}</p>
              <ResultTable resultSet={output.result} caption="Il tuo risultato" />
            </> : <p>La query non ha restituito un risultato.</p>}
          {showExpected && <div className="exam-expected-result">
            {expectedResult ? <ResultTable resultSet={expectedResult} caption="Il risultato atteso" /> :
              <p>{expectedResult === null ? 'Il risultato atteso non è disponibile. Premi «Verifica» per riprovare.' : 'Caricamento del risultato atteso…'}</p>}
          </div>}
        </div>
      </section>
    </div>
  );
}

const EMPTY_TABLES: TableInfo[] = [];
