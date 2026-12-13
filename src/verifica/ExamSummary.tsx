/** Riepilogo dei punteggi, delle risposte congelate e del registro della prova. */
import { useEffect, useRef } from 'react';
import { Icon } from '../icons/Icon.tsx';
import { REWARD } from '../points/points.ts';
import { SEB_NOTE, sebQuitUrl } from './seb.ts';
import type { Exercise } from '../themes/contract.ts';
import { DIFFICULTY_LABEL } from '../training/exercises.ts';
import { ExamConfirmation } from './ExamConfirmation.tsx';
import { ExamHeader, ExamIconPlaceholder } from './ExamInstructions.tsx';
import { answerOf, type Attempt, type Closure, type FinalVerdict, type LogEvent } from './attempt.ts';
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
  return <section className="exam-card exam-summary-emphasis" aria-label="Punti">
    <div className="exam-score">
      <div>Alla chiusura <div><strong>{allaChiusura}</strong> su {massimo}</div></div>
      {finale !== null && <div>Finale, dopo lo sblocco <div><strong>{finale}</strong> su {massimo}</div></div>}
      <p>Il 6 vale <b>{puntiDelSei} punti</b> ({soglia} % del massimo).</p>
    </div>
    <div className="exam-score-track" aria-hidden="true">
      {finale !== null && <span className="exam-score-final" style={{ width: `${100 * finale / massimo}%` }} />}
      <span className="exam-score-original" style={{ width: `${100 * (allaChiusura ?? 0) / massimo}%` }} />
      <span className="exam-score-threshold" style={{ left: `${100 * puntiDelSei / massimo}%` }} />
    </div>
    <p>{finale === null ? 'Il docente decide il voto.' : 'Il docente decide quale punteggio usare per il voto.'}</p>
  </section>;
}

function SummaryExercises({ attempt, exercises, showChecks }: {
  attempt: Attempt; exercises: readonly Exercise[]; showChecks: boolean;
}) {
  const byId = new Map(exercises.map((exercise) => [exercise.id, exercise]));
  return <section className="exam-card">
    <h2>Esercizi</h2>
    <div className="exam-summary-table">
      <table aria-label="Esiti degli esercizi">
        <thead><tr>
          <th scope="col">#</th><th scope="col">Esercizio</th><th scope="col">Esito</th>
          {attempt.chiusuraFinale && <th scope="col">Finale</th>}
          <th scope="col">Punti</th><th scope="col">Aiuti</th>
          {showChecks && <th scope="col">Verifiche</th>}
        </tr></thead>
        <tbody>{attempt.esercizi.map((id, i) => {
          const exercise = byId.get(id)!;
          const reward = REWARD[exercise.difficulty];
          const initial = attempt.chiusura!.risposte[id];
          const final = attempt.chiusuraFinale?.risposte[id];
          const { suggerimenti, verifiche } = answerOf(attempt, id);
          const initialPoints = initial.esito === 'corretto' ? reward : 0;
          return <tr key={id}>
            <td>{i + 1}</td>
            <th scope="row">
              {exercise.title}<small>{DIFFICULTY_LABEL[exercise.difficulty].toLowerCase()} · {reward} punti</small>
              {(initial.query.trim() || final?.query.trim()) && <details>
                <summary>Mostra {final ? 'le query' : 'la query'}</summary>
                {final && <small>Alla chiusura</small>}
                {initial.query.trim() ? <pre>{initial.query}</pre> : <p>Risposta vuota.</p>}
                {final && <><small>Finale</small>{final.query.trim() ? <pre>{final.query}</pre> : <p>Risposta vuota.</p>}</>}
              </details>}
            </th>
            <td><span className="exam-verdict" data-verdict={initial.esito}>{VERDICT[initial.esito]}</span></td>
            {final && <td><span className="exam-verdict" data-verdict={final.esito}>{VERDICT[final.esito]}</span></td>}
            <td className="exam-result-points">{initialPoints}{final && ` → ${final.esito === 'corretto' ? reward : 0}`}</td>
            <td>{suggerimenti === 0 ? '—' : `${suggerimenti} ${suggerimenti === 1 ? 'suggerimento' : 'suggerimenti'}`}</td>
            {showChecks && <td>{verifiche}</td>}
          </tr>;
        })}</tbody>
      </table>
    </div>
    <p>Le query sono anche nel file della prova. Il docente può rieseguirle.</p>
  </section>;
}

function logDetail(event: LogEvent, ids: readonly string[]) {
  const exercise = 'esercizio' in event ? `esercizio ${ids.indexOf(event.esercizio) + 1}` : '';
  switch (event.tipo) {
    case 'uscita': return `${event.segnali.map((signal) => SIGNAL_LABEL[signal]).join(', ')} · ${duration(event.durata)} · ${exercise}`;
    case 'ricarica': return `pagina riaperta dopo circa ${duration(event.durata)}`;
    case 'incolla': return `${event.caratteri} ${event.caratteri === 1 ? 'carattere' : 'caratteri'} · ${exercise}`;
    case 'aiuto': return `suggerimento ${event.suggerimento} · ${exercise}`;
    case 'verifica': return `${VERDICT[event.esito]} · ${exercise}`;
    case 'sblocco': return 'ripresa senza limite di tempo';
    case 'scaricamento': return 'richiesto il file della prova';
    default: return '';
  }
}

function SummaryLog({ attempt }: { attempt: Attempt }) {
  const exits = attempt.registro.filter((event) => event.tipo === 'uscita');
  const reloads = attempt.registro.filter((event) => event.tipo === 'ricarica');
  const pastes = attempt.registro.filter((event) => event.tipo === 'incolla').length;
  const outside = [...exits, ...reloads].reduce((ms, event) => ms + event.durata, 0);
  return <section className="exam-card">
    <h2>Registro della prova</h2>
    <p className="exam-log-total" data-warning={exits.length + reloads.length > 0}>
      {exits.length + reloads.length === 0 ? 'Nessuna uscita registrata' :
        `${exits.length} ${exits.length === 1 ? 'uscita' : 'uscite'} e ${reloads.length} ${reloads.length === 1 ? 'ricarica' : 'ricariche'} · fuori dalla prova per ${duration(outside)}`}
      {pastes > 0 && ` · ${pastes} ${pastes === 1 ? 'operazione' : 'operazioni'} di incolla`}
    </p>
    <ol className="exam-log">
      {attempt.registro.map((event, i) => <li key={i} data-event={event.tipo}>
        <time dateTime={new Date(event.at).toISOString()}>{CLOCK.format(event.at)}</time>
        <strong>{EVENT_LABEL[event.tipo]}</strong>
        <span>{logDetail(event, attempt.esercizi)}</span>
      </li>)}
    </ol>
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

  return <>
    <ExamHeader themeTitle={themeTitle} />
    <main className="exam-summary">
      <header>
        <p className="exam-kicker">{closureLabel(chiusura!)}
          {sblocco && chiusuraFinale && `, sbloccata alle ${CLOCK.format(sblocco.at)}, consegnata di nuovo alle ${CLOCK.format(chiusuraFinale.at)}`}
        </p>
        <h1 ref={heading} tabIndex={-1}>{title}</h1>
        {attempt.seb && <p>Safe Exam Browser rilevato. {SEB_NOTE}</p>}
        <p>{attempt.studente} · cominciata alle {CLOCK.format(attempt.inizio)} · {exam.config.minutes ? `${exam.config.minutes} min` : 'senza limite di tempo'} · {exam.config.feedback === 's' ? 'esito dopo ogni verifica' : 'esito alla fine'}</p>
      </header>
      <div className="exam-summary-grid">
        <div>
          <Points score={score} />
          <SummaryExercises attempt={attempt} exercises={exercises} showChecks={exam.config.feedback === 's'} />
          <SummaryLog attempt={attempt} />
        </div>
        <aside>
          <section className="exam-card exam-summary-emphasis">
            <h2>Consegna il file</h2>
            <p>Scarica il file e consegnalo come ti ha indicato il docente. Nel file ci sono il tuo nome, le query, i punti e il registro della prova.</p>
            <button type="button" className="primary" disabled={controller.busy} onClick={() => controller.download(controller.activeIndex)}>
              <Icon name="download" /> Scarica il file della prova
            </button>
            <p className="exam-file-name">{examFileName(exam, attempt)}</p>
            {controller.seb ? <>
              <p>Prima di chiudere SEB, controlla che il download sia terminato. Alla riapertura potresti perdere l’accesso al riepilogo.</p>
              {downloaded && <a className="button" href={sebQuitUrl(window.location)}>Chiudi Safe Exam Browser</a>}
            </> : <p>Per scaricarlo di nuovo, riapri il link della verifica nello stesso browser entro 30 giorni dalla chiusura.</p>}
            {controller.error && <p role="alert">{controller.error}</p>}
          </section>
          {controller.desktop && controller.seb === attempt.seb && attempt.stato === 'chiusa' && <section className="exam-card">
            <h2><ExamIconPlaceholder /> Riprendere senza tempo</h2>
            <p>Riprendi la prova solo se te lo chiede il docente. Puoi farlo una sola volta.</p>
            <ExamConfirmation title="Riprendere senza tempo?" label="Riprendi senza tempo" disabled={controller.busy}
              onConfirm={() => void controller.enter({ unlock: true })}>
              <p>Riprenderai la prova senza limite di tempo. Il sito registra l’ora dello sblocco e conserva il punteggio di adesso
                (<strong>{score.allaChiusura} su {score.massimo}</strong>) accanto a quello finale.</p>
              <p>Puoi farlo una sola volta.</p>
            </ExamConfirmation>
          </section>}
          {controller.desktop && <section className="exam-card">
            <h2>Un altro studente su questo computer?</h2>
            <ExamConfirmation title="Cominciare una nuova prova?" label="Comincia una nuova prova" disabled={controller.busy}
              onConfirm={controller.prepareNewAttempt}>
              <p>Il prossimo studente potrà scrivere il proprio nome. Il file di questa prova resterà scaricabile in questo browser.</p>
            </ExamConfirmation>
          </section>}
          {previous.length > 0 && <section className="exam-card">
            <h2>Altre prove in questo browser</h2>
            <ul className="exam-previous">
              {previous.toReversed().map(({ attempt: item, index }) => <li key={index}>
                <span><strong>{item.studente}</strong><br />{closureLabel((item.chiusuraFinale ?? item.chiusura)!)}</span>
                <button type="button" disabled={controller.busy} aria-label={`Scarica la prova di ${item.studente}`}
                  onClick={() => controller.download(index)}>Scarica</button>
              </li>)}
            </ul>
          </section>}
        </aside>
      </div>
    </main>
  </>;
}
