/** Riepilogo dei punteggi, delle risposte congelate e del registro della prova. */
import { useEffect, useRef } from 'react';
import { Icon } from '../icons/Icon.tsx';
import { REWARD } from '../points/points.ts';
import { SEB_NOTE, sebQuitUrl } from './seb.ts';
import type { Exercise } from '../themes/contract.ts';
import { DIFFICULTY_LABEL } from '../training/exercises.ts';
import { ExamConfirmation } from './ExamConfirmation.tsx';
import { ExamHeader } from './ExamInstructions.tsx';
import { answerOf, type Attempt, type Closure, type FinalVerdict, type LogEvent } from './attempt.ts';
import { FEEDBACK_TIMING } from './examLabels.ts';
import { examFileName } from './examFile.ts';
import { examScore } from './grading.ts';
import type { Exam } from './selection.ts';
import type { useExam } from './useExam.ts';

const CLOCK = new Intl.DateTimeFormat('it-IT', { hour: 'numeric', minute: '2-digit' });
const VERDICT: Record<FinalVerdict, string> = {
  corretto: 'Corretta', sbagliato: 'Sbagliata', errore: 'Errore', tempo: 'Tempo', vuoto: 'Vuota',
};
const EVENT_LABEL: Record<LogEvent['tipo'], string> = {
  inizio: 'Inizio', uscita: 'Uscita', ricarica: 'Ricarica', incolla: 'Incolla', aiuto: 'Aiuto',
  verifica: 'Verifica', consegna: 'Consegna', scadenza: 'Scadenza', sblocco: 'Sblocco', scaricamento: 'Download',
};
const SIGNAL_LABEL = { 'schermo-intero': 'schermo intero', fuoco: 'cambio di finestra', scheda: 'scheda nascosta' };

function duration(ms: number) {
  const seconds = Math.round(ms / 1000);
  const minutes = Math.floor(seconds / 60);
  return minutes ? `${minutes} min ${seconds % 60} s` : `${seconds} s`;
}

function closureLabel(closure: Closure) {
  return `${closure.motivo === 'scadenza' ? 'Tempo scaduto' : 'Consegnata'} alle ${CLOCK.format(closure.at)}`;
}

function Points({ score }: { score: ReturnType<typeof examScore> }) {
  const { allaChiusura, finale, massimo, soglia, puntiDelSei } = score;
  const at = (points: number) => `${massimo ? 100 * points / massimo : 0}%`;
  return <section className="v-group v-group-strong exam-score-card" aria-label="Punti">
    <div className="exam-score">
      <div className="exam-score-values">
        <div>
          <span className="exam-score-label">Alla chiusura</span>{' '}
          <span className="exam-score-value"><strong>{allaChiusura}</strong> <span>su {massimo}</span></span>
        </div>
        {finale !== null && <div>
          <span className="exam-score-label">Finale, dopo lo sblocco</span>{' '}
          <span className="exam-score-value"><strong>{finale}</strong> <span>su {massimo}</span></span>
        </div>}
      </div>
      <p className="exam-score-threshold-text">Il 6 vale <strong>{puntiDelSei} punti</strong><small>il {soglia} % del massimo</small></p>
    </div>
    <div className="exam-score-bar" aria-hidden="true">
      <div className="exam-score-track">
        {finale !== null && <span className="exam-score-final" style={{ width: at(finale) }} />}
        <span className="exam-score-original" style={{ width: at(allaChiusura ?? 0) }} />
        <span className="exam-score-threshold" style={{ left: at(puntiDelSei) }} />
      </div>
      <div className="exam-score-scale"><span>0</span><span style={{ left: at(puntiDelSei) }}>6</span><span>{massimo}</span></div>
    </div>
    {finale !== null && <p>Il docente decide quale dei due punteggi conta.</p>}
  </section>;
}

function SummaryExercises({ attempt, exercises, showChecks }: {
  attempt: Attempt; exercises: readonly Exercise[]; showChecks: boolean;
}) {
  const byId = new Map(exercises.map((exercise) => [exercise.id, exercise]));
  return <section className="v-section" aria-labelledby="exam-summary-exercises">
    <h2 className="v-label" id="exam-summary-exercises">Esercizi</h2>
    <ol className="v-group" aria-label="Esiti degli esercizi">
      {attempt.esercizi.map((id, i) => {
        const exercise = byId.get(id)!;
        const reward = REWARD[exercise.difficulty];
        const initial = attempt.chiusura!.risposte[id];
        const final = attempt.chiusuraFinale?.risposte[id];
        const { suggerimenti, verifiche } = answerOf(attempt, id);
        const initialPoints = initial.esito === 'corretto' ? reward : 0;
        const finalPoints = final && (final.esito === 'corretto' ? reward : 0);
        const meta = [
          DIFFICULTY_LABEL[exercise.difficulty].toLowerCase(),
          `${reward} punti`,
          suggerimenti > 0 && `${suggerimenti} ${suggerimenti === 1 ? 'suggerimento' : 'suggerimenti'}`,
          showChecks && verifiche > 0 && `${verifiche} ${verifiche === 1 ? 'verifica' : 'verifiche'}`,
        ].filter(Boolean).join(' · ');
        return <li className="v-row exam-summary-exercise" key={id}>
          <span className="display" aria-hidden="true">{i + 1}</span>
          <div className="v-row-main">
            <span className="v-row-title">{exercise.title}</span>
            <span className="v-row-meta">{meta}</span>
            {(initial.query.trim() || final?.query.trim()) && <details>
              <summary>Mostra {final ? 'le query' : 'la query'}</summary>
              {final && <small>Alla chiusura</small>}
              {initial.query.trim() ? <pre>{initial.query}</pre> : <small>Risposta vuota.</small>}
              {final && <><small>Finale</small>{final.query.trim() ? <pre>{final.query}</pre> : <small>Risposta vuota.</small>}</>}
            </details>}
          </div>
          <span className="v-pill" data-verdict={initial.esito}>{VERDICT[initial.esito]}</span>
          {final && <span className="v-pill" data-verdict={final.esito} aria-label={`Finale: ${VERDICT[final.esito]}`}>{VERDICT[final.esito]}</span>}
          <span className="exam-result-points" aria-label={`${finalPoints ?? initialPoints} punti`}>{final ? `${initialPoints}→${finalPoints}` : initialPoints}</span>
        </li>;
      })}
    </ol>
    <p className="v-note">Le query sono salvate nel file della prova, così il docente può rieseguirle.</p>
  </section>;
}

function logDetail(event: LogEvent, ids: readonly string[]) {
  const exercise = 'esercizio' in event ? `esercizio ${ids.indexOf(event.esercizio) + 1}` : '';
  switch (event.tipo) {
    case 'uscita': return `${event.segnali.map((signal) => SIGNAL_LABEL[signal]).join(', ')} · ${duration(event.durata)} · ${exercise}`;
    case 'ricarica': return `pagina riaperta dopo circa ${duration(event.durata)}`;
    case 'incolla': return `${event.caratteri} ${event.caratteri === 1 ? 'carattere' : 'caratteri'} · ${exercise}`;
    case 'aiuto': return `suggerimento ${event.suggerimento} · ${exercise}`;
    case 'verifica': return `${VERDICT[event.esito].toLowerCase()} · ${exercise}`;
    case 'sblocco': return 'ripresa senza limite di tempo';
    case 'scaricamento': return 'richiesto il file della prova';
    default: return '';
  }
}

/** Una riga per evento del registro: ora, tipo, dettagli. Serve anche alla ricorrezione. */
export function LogRows({ events, detail }: { events: readonly { tipo: string; at: number | string }[]; detail(index: number): string }) {
  return <ol className="v-group exam-log">
    {events.map((event, i) => <li key={i} className="v-row" data-event={event.tipo}>
      <time dateTime={new Date(event.at).toISOString()}>{CLOCK.format(new Date(event.at))}</time>
      <strong>{EVENT_LABEL[event.tipo as LogEvent['tipo']] ?? event.tipo}</strong>
      <span>{detail(i)}</span>
    </li>)}
  </ol>;
}

function SummaryLog({ attempt }: { attempt: Attempt }) {
  const exits = attempt.registro.filter((event) => event.tipo === 'uscita');
  const reloads = attempt.registro.filter((event) => event.tipo === 'ricarica');
  const pastes = attempt.registro.filter((event) => event.tipo === 'incolla').length;
  const outside = [...exits, ...reloads].reduce((ms, event) => ms + event.durata, 0);
  const parts = [
    exits.length > 0 && `${exits.length} ${exits.length === 1 ? 'uscita' : 'uscite'}`,
    reloads.length > 0 && `${reloads.length} ${reloads.length === 1 ? 'ricarica' : 'ricariche'}`,
    exits.length + reloads.length > 0 && `fuori per ${duration(outside)}`,
    pastes > 0 && `${pastes} incolla`,
  ].filter(Boolean);
  return <section className="v-section" aria-labelledby="exam-summary-log">
    <div className="v-label">
      <h2 id="exam-summary-log">Registro della prova</h2>
      <span className="exam-log-total" data-warning={parts.length > 0}>{parts.length ? parts.join(' · ') : 'Nessuna uscita registrata'}</span>
    </div>
    <LogRows events={attempt.registro} detail={(i) => logDetail(attempt.registro[i], attempt.esercizi)} />
  </section>;
}

/** Mostra la prova chiusa e le azioni disponibili per questo archivio. */
export function ExamSummary({ title, themeTitle, exam, exercises, attempt, controller }: {
  title: string; themeTitle: string; exam: Exam; exercises: readonly Exercise[]; attempt: Attempt;
  controller: ReturnType<typeof useExam>;
}) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => { heading.current?.focus(); }, []);
  const score = examScore(attempt, { config: exam.config, exercises });
  const { chiusura, sblocco, chiusuraFinale } = attempt;
  const downloaded = attempt.registro.findLast((event) => ['scaricamento', 'scadenza', 'consegna'].includes(event.tipo))?.tipo === 'scaricamento';
  const previous = controller.archive.attempts.flatMap((item, index) =>
    index === controller.activeIndex ? [] : [{ attempt: item, index }]);
  const canUnlock = !!exam.config.resume && controller.desktop && controller.seb === attempt.seb && attempt.stato === 'chiusa';
  const expired = (chiusuraFinale ?? chiusura)!.motivo === 'scadenza';

  return <div className="vui">
    <ExamHeader themeTitle={themeTitle} />
    <main className="exam-summary">
      <header className="exam-summary-head">
        <p className="exam-status" data-tone={expired ? 'warning' : undefined}>
          <Icon name={expired ? 'clock' : 'circle-check'} />
          <span>{closureLabel(chiusura!)}
            {sblocco && chiusuraFinale && `, sbloccata alle ${CLOCK.format(sblocco.at)}, consegnata di nuovo alle ${CLOCK.format(chiusuraFinale.at)}`}</span>
        </p>
        <h1 ref={heading} tabIndex={-1}>{title}</h1>
        <p>{attempt.studente} · cominciata alle {CLOCK.format(attempt.inizio)} · {exam.config.minutes ? `${exam.config.minutes} minuti` : 'senza limite di tempo'} · {FEEDBACK_TIMING[exam.config.feedback]}</p>
        {attempt.seb && <p>Safe Exam Browser rilevato. {SEB_NOTE}</p>}
      </header>
      <div className="exam-summary-grid">
        <div className="exam-summary-main">
          <Points score={score} />
          <SummaryExercises attempt={attempt} exercises={exercises} showChecks={exam.config.feedback !== 'f'} />
          <SummaryLog attempt={attempt} />
        </div>
        <aside className="exam-summary-side">
          <section className="v-group v-group-strong v-card exam-deliver" aria-labelledby="exam-deliver-title">
            <h2 id="exam-deliver-title">Consegna il file</h2>
            <p>Scarica il file della prova e consegnalo come dice il docente. Contiene il tuo nome, le query, i punti e il registro.</p>
            <button type="button" className="primary" disabled={controller.busy} onClick={() => void controller.download(controller.activeIndex)}>
              <Icon name="download" /> Scarica il file della prova
            </button>
            <p className="exam-file-name">{examFileName(exam, attempt)}</p>
            {exam.config.signed && <p className="v-note-icon"><Icon name="file-contract" /><span>Il file è firmato: se viene modificato, il sito lo segnala al docente durante la correzione.</span></p>}
            {controller.seb ? <>
              <p>Prima di chiudere SEB, controlla che il download sia terminato. Alla riapertura potresti non ritrovare questa pagina.</p>
              {downloaded && <a className="button v-secondary" href={sebQuitUrl(window.location)}>Chiudi Safe Exam Browser</a>}
            </> : <p>Se riapri il link in questo browser ritrovi questa pagina, per 30 giorni.</p>}
            {controller.error && <p className="v-callout" data-tone="error" role="alert">{controller.error}</p>}
          </section>
          {(canUnlock || controller.desktop) && <section className="v-section" aria-labelledby="exam-more-title">
            <h2 className="v-label" id="exam-more-title">Altre azioni</h2>
            <div className="v-group">
              {canUnlock && <ExamConfirmation title="Riprendere senza tempo?" label="Riprendi senza tempo" icon={<Icon name="lock-open" />}
                onConfirm={() => void controller.enter({ unlock: true })}
                disabled={controller.busy} rowNote="Solo se te lo chiede il docente. Una volta sola.">
                <p>La prova si riapre senza limite di tempo e lo sblocco si registra con l’ora. Il punteggio di adesso,
                  {' '}<strong>{score.allaChiusura} su {score.massimo}</strong>, resta nel riepilogo accanto a quello finale.</p>
                <p className="v-callout" data-tone="warning"><Icon name="triangle-exclamation" /><span>Si può fare una volta sola.</span></p>
              </ExamConfirmation>}
              {controller.desktop && <ExamConfirmation title="Cominciare una nuova prova?" label="Comincia una nuova prova" icon={<Icon name="circle-plus" />}
                onConfirm={controller.prepareNewAttempt}
                disabled={controller.busy} rowNote="Per un altro studente su questo computer.">
                <p>Il prossimo studente scrive il suo nome e comincia da capo. Il file di questa prova resta scaricabile in questo browser.</p>
              </ExamConfirmation>}
            </div>
          </section>}
          {previous.length > 0 && <section className="v-section" aria-labelledby="exam-previous-title">
            <h2 className="v-label" id="exam-previous-title">Altre prove in questo browser</h2>
            <ul className="v-group exam-previous">
              {previous.toReversed().map(({ attempt: item, index }) => <li className="v-row" key={index}>
                <span className="v-row-main"><span className="v-row-title">{item.studente}</span><span className="v-row-meta">{closureLabel((item.chiusuraFinale ?? item.chiusura)!)}</span></span>
                <button type="button" className="v-tertiary" disabled={controller.busy} aria-label={`Scarica la prova di ${item.studente}`}
                  onClick={() => void controller.download(index)}><Icon name="download" /> Scarica</button>
              </li>)}
            </ul>
          </section>}
        </aside>
      </div>
    </main>
  </div>;
}
