/** Barra della prova, pannello di consultazione e coperta delle uscite. */
import { useEffect, useRef, useState } from 'react';
import { ErSection } from '../er/ErSection.tsx';
import { Icon } from '../icons/Icon.tsx';
import { LogicalSection } from '../logical/LogicalSection.tsx';
import type { SandboxController } from '../sandbox/useSandbox.ts';
import { chooseSiteScheme, useSiteScheme } from '../scheme/siteScheme.ts';
import type { DatabaseSource, SqlEngine } from '../sql/engine.ts';
import type { Exercise, Theme } from '../themes/contract.ts';
import { TraceText } from '../trace/TraceSection.tsx';
import { DIFFICULTY_LABEL } from '../training/exercises.ts';
import { ExamConfirmation } from './ExamConfirmation.tsx';
import { ExamWorkspace } from './ExamWorkspace.tsx';
import { expectedTableSeen } from './feedback.ts';
import { answerLabel, answerStatus } from './examLabels.ts';
import { answerOf, changedAfterVerification, exitCount, remainingTime, type AttemptView, type ExitSignal } from './attempt.ts';
import type { Exam } from './selection.ts';
import type { useExam } from './useExam.ts';

const REFERENCES = {
  trace: { title: 'Traccia', icon: 'file-lines' },
  er: { title: 'Schema ER', icon: 'entity-relationship' },
  logical: { title: 'Modello logico', icon: 'table' },
} as const;
type Reference = keyof typeof REFERENCES;
const REFERENCE_KEYS = Object.keys(REFERENCES) as Reference[];
const SIGNALS: Record<ExitSignal, { reason: string; label: string }> = {
  'schermo-intero': { reason: 'Hai lasciato lo schermo intero', label: 'schermo intero' },
  fuoco: { reason: 'Hai cambiato finestra', label: 'cambio di finestra' },
  scheda: { reason: 'La scheda della prova è stata nascosta', label: 'scheda nascosta' },
};
const CLOCK = new Intl.DateTimeFormat('it-IT', { hour: 'numeric', minute: '2-digit' });

function timer(ms: number) {
  const seconds = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

function elapsed(ms: number) {
  const seconds = Math.round(ms / 1000);
  if (seconds < 60) return seconds === 1 ? 'un secondo' : `${seconds} secondi`;
  const minutes = Math.floor(seconds / 60);
  const remainder = seconds % 60;
  return `${minutes} min${remainder ? ` e ${remainder} s` : ''}`;
}

function Cover({ view, now, busy, error, closing, timedOut, onReturn }: {
  view: AttemptView; now: number; busy: boolean; error: string; closing: boolean; timedOut: boolean; onReturn(): void;
}) {
  const returnButton = useRef<HTMLButtonElement>(null);
  useEffect(() => { returnButton.current?.focus(); }, []);
  const exit = view.attempt.uscitaAperta;
  const reload = view.attempt.registro.findLast((event) => event.tipo === 'ricarica');
  const reloadOnly = view.copertaDaRicarica && !exit;
  const reason = exit && SIGNALS[exit.segnali[0]].reason;
  return (
    <section className="exam-cover" role="alertdialog" aria-modal="true" aria-labelledby="exam-cover-title" aria-describedby="exam-cover-info">
      <div>
        <Icon name="eye-slash" />
        <h1 id="exam-cover-title">{timedOut ? 'Tempo scaduto' : closing ? 'Consegna in corso' : reloadOnly ? 'La pagina è stata ricaricata' : 'La prova è nascosta'}</h1>
        {closing ? <p id="exam-cover-info">Chiusura della prova in corso…</p> : <>
          <p id="exam-cover-info">{exit ? `${reason} alle ${CLOCK.format(exit.at)}. L’uscita è registrata con l’ora e la durata, e il docente la vedrà nel riepilogo.`
            : reload ? `La pagina si è riaperta alle ${CLOCK.format(reload.at)}, dopo circa ${elapsed(reload.durata)}. La ricarica è registrata e il docente la vedrà nel riepilogo.`
            : 'Il browser sta riaprendo il tentativo salvato.'}</p>
          {exit && <p className="exam-cover-detail">Uscita n. {exitCount(view.attempt)} · fuori da {timer(now - exit.at)} · {exit.segnali.map((s) => SIGNALS[s].label).join(', ')}</p>}
          <button ref={returnButton} type="button" className="primary" disabled={busy} onClick={onReturn}><Icon name="expand" /> Torna alla prova</button>
          <p className="exam-cover-note">{view.attempt.seb ? 'La prova torna visibile e riprendi dall’esercizio in cui eri.' : 'Il browser torna a schermo intero e la prova torna visibile.'} Le query scritte finora sono salvate.</p>
          {error && <p role="alert">{error}</p>}
        </>}
      </div>
    </section>
  );
}

/** Schema ER o modello logico in una finestra grande quanto lo schermo, con il diagramma intero. */
function ZoomDialog({ title, onClose, children }: { title: string; onClose(): void; children: React.ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  // Nessuna chiusura nel cleanup: chiuderla farebbe scattare `onClose`; smontata, sparisce da sé.
  useEffect(() => {
    if (dialog.current && !dialog.current.open) dialog.current.showModal();
  }, []);
  return (
    <dialog ref={dialog} className="exam-zoom vui" aria-label={title} onClose={onClose}
      onClick={(event) => { if (event.target === dialog.current) dialog.current?.close(); }}>
      <header>
        <h2>{title}</h2>
        <button type="button" className="v-secondary" autoFocus onClick={() => dialog.current?.close()}>Chiudi</button>
      </header>
      <div className="exam-zoom-content">{children}</div>
    </dialog>
  );
}

/** Mostra l’esercizio attivo, con i riferimenti del tema consultabili nella stessa pagina. */
export function ExamRoom({ theme, title, exam, exercises, source, sql, hasEr, schema, controller, view }: {
  theme: Theme; title: string; exam: Exam; exercises: readonly Exercise[]; source: DatabaseSource; sql: SqlEngine; hasEr: boolean;
  schema: SandboxController; controller: ReturnType<typeof useExam>; view: AttemptView;
}) {
  const { dispatch, now, closing, enter, covered } = controller;
  const { attempt } = view;
  const ids = attempt.esercizi;
  const id = attempt.esercizioCorrente ?? ids[0];
  const index = ids.indexOf(id);
  const exercise = exercises.find((item) => item.id === id)!;
  const [reference, setReference] = useState<Reference | null>(null);
  const [zoom, setZoom] = useState(false);
  const opener = useRef<HTMLButtonElement>(null);
  const closeReference = useRef<HTMLButtonElement>(null);
  const tables = schema.state.status === 'ready' ? schema.state.sandbox.tables : undefined;
  const scheme = useSiteScheme();
  const remaining = remainingTime(attempt, exam.config, now);
  const low = remaining !== null && remaining <= 300_000;
  const exits = exitCount(attempt);
  const timedOut = remaining === 0;
  const showCover = covered || timedOut || closing;
  const referenceVisible = reference !== null && !showCover;
  const empty = ids.flatMap((id, i) => answerOf(attempt, id).query.trim() ? [] : [i + 1]);
  const edited = changedAfterVerification(attempt).map((id) => ids.indexOf(id) + 1);

  useEffect(() => {
    if (referenceVisible) closeReference.current?.focus();
  }, [referenceVisible, reference]);

  function closePanel() {
    setReference(null);
    setZoom(false);
    opener.current?.focus();
  }

  return (
    <main className="exam-room vui" data-covered={showCover} data-feedback={exam.config.feedback} onKeyDown={(event) => {
      // Esc nella vista grande chiude solo quella (lo fa il dialogo da sé).
      if (!referenceVisible || event.key !== 'Escape' || (event.target as Element).closest('dialog')) return;
      event.preventDefault();
      closePanel();
    }}>
      <header className="exam-room-bar">
        <div className="exam-room-title"><h1>{title}</h1><p>{attempt.studente} · {theme.manifest.title}</p></div>
        {!showCover && <>
          <nav aria-label="Esercizi della prova" className="exam-steps" data-compact={ids.length > 10}
            style={{ '--exam-columns': ids.length > 20 ? 15 : 10 } as React.CSSProperties}
            data-wrap={ids.length > 15}>
            {ids.map((exerciseId, i) => {
              const item = exercises.find((candidate) => candidate.id === exerciseId)!;
              const answer = answerOf(attempt, exerciseId);
              return <button key={exerciseId} type="button" onClick={() => dispatch({ tipo: 'navigazione', esercizio: exerciseId })}
                aria-label={`Esercizio ${i + 1}, ${DIFFICULTY_LABEL[item.difficulty].toLowerCase()}, ${answerLabel(answer)}`}
                data-answer={answerStatus(answer)} aria-current={i === index ? 'step' : undefined}>{i + 1}</button>;
            })}
          </nav>
          <div className="exam-reference-buttons" role="group" aria-label="Consulta">
            {REFERENCE_KEYS.filter(key => key !== 'er' || hasEr).map((key) => (
              <button type="button" className="v-tertiary" key={key} aria-label={REFERENCES[key].title} aria-pressed={reference === key}
                onClick={(event) => {
                  if (reference === key) closePanel();
                  else {
                    opener.current = event.currentTarget;
                    setReference(key);
                  }
                }}><Icon name={REFERENCES[key].icon} /><span>{REFERENCES[key].title}</span></button>
            ))}
          </div>
        </>}
        <div className="exam-room-controls">
          {remaining !== null && (
            <div className="exam-counter exam-time" data-warning={low} role="timer" aria-label="Tempo residuo">
              <Icon name="clock" />{showCover && !timedOut && <span>Il tempo scorre</span>}<time>{timer(remaining)}</time>
            </div>
          )}
          {attempt.sblocco && <div className="exam-counter" data-warning="true">
            <Icon name="lock-open" /> Senza tempo · sbloccata alle {CLOCK.format(attempt.sblocco.at)}
          </div>}
          <span className="exam-sr-only" role="status">{low && remaining > 0 ? 'Restano cinque minuti o meno.' : ''}</span>
          <div className="exam-counter" data-warning={exits > 0} role="status" aria-label={`Uscite registrate: ${exits}`}>
            <Icon name="eye-slash" /> {exits} {exits === 1 ? 'uscita' : 'uscite'}
          </div>
          <button type="button" className="v-icon-button exam-scheme" aria-label={`Passa allo schema ${scheme === 'chiaro' ? 'scuro' : 'chiaro'}`}
            onClick={() => chooseSiteScheme(scheme === 'chiaro' ? 'scuro' : 'chiaro')}>
            <Icon name={scheme === 'chiaro' ? 'moon' : 'sun'} />
          </button>
          {!showCover && <ExamConfirmation title="Consegnare la prova?" label="Consegna" cancel="Torna alla prova"
            primary icon={<Icon name="flag-checkered" />} onConfirm={controller.submit}>
            <p>Dopo la consegna non puoi più cambiare le risposte. Il sito corregge le query che trova negli editor.</p>
            {(empty.length > 0 || edited.length > 0) && <ul className="v-group" aria-label="Da controllare">
              {empty.map((n) => <li className="v-row" data-tone="muted" key={`vuoto-${n}`}><Icon name="circle-minus" /><span><strong>Esercizio {n}</strong> · senza risposta</span></li>)}
              {edited.map((n) => <li className="v-row" data-tone="warning" key={`modifica-${n}`}><Icon name="triangle-exclamation" /><span><strong>Esercizio {n}</strong> · modificato dopo la verifica</span></li>)}
            </ul>}
          </ExamConfirmation>}
        </div>
      </header>
      <div className="exam-room-content" hidden={showCover} inert={showCover}>
        {schema.state.status === 'failed' && <p className="notice notice-error" role="alert">Il database non si è aperto. Ricarica la pagina per riprovare.</p>}
        <ExamWorkspace key={id} exercise={exercise} answer={answerOf(attempt, id)} index={index} ids={ids} config={exam.config}
          showExpected={expectedTableSeen(exam.config.feedback, attempt.registro, id)}
          source={source} sql={sql} tables={tables} databaseReady={schema.state.status === 'ready'} dispatch={dispatch} />
        {referenceVisible && (
          <aside className="exam-reference" role="dialog" aria-modal="false" aria-labelledby="exam-reference-title">
            <header><h2 id="exam-reference-title">{REFERENCES[reference].title}</h2>
              <span className="exam-reference-actions">
                {reference !== 'trace' && <button type="button" className="v-tertiary" onClick={() => setZoom(true)}>
                  <Icon name="expand" /> Ingrandisci</button>}
                <button ref={closeReference} type="button" className="v-secondary" onClick={closePanel}>Torna all’esercizio</button>
              </span>
            </header>
            <div className="exam-reference-content">
              {reference === 'trace' ? <TraceText theme={theme} /> :
                reference === 'er' ? <ErSection theme={theme} /> : <LogicalSection theme={theme} controller={schema} />}
            </div>
            {zoom && reference !== 'trace' && <ZoomDialog title={REFERENCES[reference].title} onClose={() => setZoom(false)}>
              {reference === 'er' ? <ErSection theme={theme} /> : <LogicalSection theme={theme} controller={schema} />}
            </ZoomDialog>}
          </aside>
        )}
      </div>
      {showCover && <Cover view={view} now={now} busy={controller.busy} error={controller.error}
        closing={closing || timedOut} timedOut={timedOut} onReturn={() => void enter()} />}
    </main>
  );
}
