/** Istruzioni, regole e accesso alla prova. */
import { useState } from 'react';
import { Icon } from '../icons/Icon.tsx';
import { REWARD } from '../points/points.ts';
import { SchemeSwitch } from '../scheme/SchemeSwitch.tsx';
import { chooseSiteScheme, useSiteScheme } from '../scheme/siteScheme.ts';
import type { Exercise } from '../themes/contract.ts';
import type { Verifica } from './link.ts';
import { selectExamExercises } from './selection.ts';

import { HINT_LABEL } from './examLabels.ts';

/** Segnaposto delle icone RB che mancano nelle risorse locali. */
export function ExamIconPlaceholder() {
  return <span className="exam-icon-placeholder" aria-hidden="true" />;
}

/** Barra ridotta delle istruzioni e degli stati senza prova in corso. */
export function ExamHeader({ themeTitle }: { themeTitle?: string }) {
  const scheme = useSiteScheme();
  return (
    <header className="exam-header">
      <span className="site-brand">SQL Academy</span>
      <span className="exam-header-context">Verifica{themeTitle && ` · ${themeTitle}`}</span>
      <SchemeSwitch scheme={scheme} onChoose={chooseSiteScheme} icons={{ chiaro: { name: 'sun' }, scuro: { name: 'moon' } }} />
    </header>
  );
}

/** Spiega quali dispositivi possono aprire la prova e permette di copiarne il link. */
export function ExamDesktopNotice({ title, themeTitle, started }: { title: string; themeTitle: string; started: boolean }) {
  const [copy, setCopy] = useState('');
  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopy('Link copiato.');
    } catch {
      setCopy('Seleziona il link nel campo e copialo.');
    }
  }

  return (
    <>
      <ExamHeader />
      <main className="exam-desktop">
        <ExamIconPlaceholder />
        <h1>Per eseguire questa prova è necessario un computer</h1>
        {started && <p>Hai già cominciato la verifica. Le risposte sono salvate nel browser che hai usato per iniziare.</p>}
        <p>Apri lo stesso link da un computer con mouse o trackpad.</p>
        <section className="exam-card">
          <h2>{title}</h2>
          <p>{themeTitle}</p>
          <input aria-label="Link della verifica" value={window.location.href} readOnly />
          <button type="button" className="primary" onClick={() => void copyLink()}><Icon name="copy" /> Copia il link</button>
          <p role="status">{copy}</p>
        </section>
      </main>
    </>
  );
}

/** Mostra le regole del link e raccoglie il nome prima di chiedere lo schermo intero. */
export function ExamInstructions({ title, themeTitle, config, exercises, seb, busy, error, onStart }: {
  title: string; themeTitle: string; config: Verifica; exercises: readonly Exercise[];
  seb: boolean; busy: boolean; error: string; onStart(name: string): void;
}) {
  const [name, setName] = useState('');
  const selection = selectExamExercises(config, exercises, config.mode === 'e' ? 0 : null);
  const count = selection.exercises.length;
  const points = selection.exercises.reduce((total, exercise) => total + REWARD[exercise.difficulty], 0);
  const valid = Array.from(name.trim()).length >= 3;
  const breakdown = config.mode === 'e'
    ? (['facile', 'medio', 'difficile'] as const).flatMap((difficulty, i) => {
        const n = selection.exercises.filter((exercise) => exercise.difficulty === difficulty).length;
        return n ? [`${n} ${n === 1 ? difficulty : ['facili', 'medi', 'difficili'][i]}`] : [];
      }).join(', ')
    : '';
  const instructions = [
    ...(seb ? [] : [
      [null, <>La prova comincia <strong>a schermo intero</strong>. Puoi uscirne, cambiare finestra o scheda e ricaricare la pagina. Il sito registra questi eventi con l’ora e la durata.</>],
      ['file-lines', <>Se la prova si copre, premi «Torna alla prova». Il docente trova gli eventi nel riepilogo e nel file della prova.</>],
    ] as const),
    ['entity-relationship', <>Dalla barra della prova puoi consultare la traccia, lo schema ER e il modello logico.</>],
    ['terminal-window', <>Il browser salva le query mentre scrivi.{!seb && ' Se la pagina si chiude, riapri lo stesso link nello stesso browser per riprendere.'} Se cade la rete, non ricaricare la pagina e continua nella stessa scheda.</>],
    ['download', <>Alla fine scarica il <strong>file della prova</strong> e consegnalo come ti ha indicato il docente.{seb && ' Controlla che il file sia stato salvato prima di chiudere Safe Exam Browser.'}</>],
  ] as const;

  return (
    <>
      <ExamHeader themeTitle={themeTitle} />
      <main className="exam-instructions">
        <section className="exam-intro">
          <p className="exam-kicker">Verifica</p>
          <h1>{title}</h1>
          <h2>Prima di cominciare</h2>
          <ul>
            {instructions.map(([icon, text]) => (
              <li key={icon ?? 'schermo-intero'}>{icon ? <Icon name={icon} /> : <ExamIconPlaceholder />}<span>{text}</span></li>
            ))}
          </ul>
        </section>
        <div className="exam-start">
          <section className="exam-card">
            <h2>Le regole di questa prova</h2>
            <dl className="exam-rules">
              <dt>Esercizi</dt><dd>{config.mode === 'f' ? `${count}, nello stesso ordine per tutti` : `${count} per la tua prova (${breakdown})`}</dd>
              <dt>Tempo</dt><dd>{config.minutes ? `${config.minutes} min da quando cominci. Alla scadenza la prova si chiude da sola.` : 'Senza limite'}</dd>
              <dt>Aiuti</dt><dd>{HINT_LABEL[config.hints]}</dd>
              <dt>Esito</dt><dd>{config.feedback === 's' ? 'Dopo ogni verifica' : 'Alla fine. Durante la prova puoi eseguire le query e vedere le righe che restituiscono.'}</dd>
              <dt>Punti</dt><dd>10, 20 o 30 a esercizio, secondo la difficoltà. {points} punti in tutto.</dd>
            </dl>
            {selection.missing > 0 && <p className="notice notice-warning" role="status"><Icon name="triangle-exclamation" />
              {count === 0 ? 'Gli esercizi richiesti non sono disponibili. Chiedi al docente un nuovo link.' :
                `Esercizi mancanti rispetto al link del docente: ${selection.missing}. Puoi svolgere quelli disponibili.`}
            </p>}
          </section>
          {count > 0 && (
            <form className="exam-card exam-name" onSubmit={(event) => {
              event.preventDefault();
              if (valid && !busy) onStart(name.trim());
            }}>
              <h2>Chi sei</h2>
              <label htmlFor="exam-student">Nome e cognome</label>
              <input id="exam-student" autoComplete="name" placeholder="Anna Bianchi" value={name}
                onChange={(event) => setName(event.target.value)} aria-describedby="exam-name-info" />
              <p id="exam-name-info">Il sito salva nome e cognome solo in questo browser e nel file che scarichi. Non li invia.</p>
              {seb && <p className="notice">Sei in Safe Exam Browser. La prova si apre direttamente nell’app.</p>}
              <button type="submit" className="primary" disabled={!valid || busy}><ExamIconPlaceholder /> {seb ? 'Comincia la prova' : 'Comincia a schermo intero'}</button>
              {!valid && <p>Scrivi nome e cognome per cominciare.</p>}
              {error && <p role="alert">{error}</p>}
            </form>
          )}
        </div>
      </main>
    </>
  );
}
