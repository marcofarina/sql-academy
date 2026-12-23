/** Istruzioni, regole e accesso alla prova. */
import { useState } from 'react';
import { Icon } from '../icons/Icon.tsx';
import { REWARD } from '../points/points.ts';
import { SchemeSwitch } from '../scheme/SchemeSwitch.tsx';
import { chooseSiteScheme, useSiteScheme } from '../scheme/siteScheme.ts';
import type { Exercise } from '../themes/contract.ts';
import type { Verifica } from './link.ts';
import { selectExamExercises } from './selection.ts';

import { FEEDBACK_TIMING, HINT_SHORT } from './examLabels.ts';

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
export function ExamDesktopNotice({ title, themeTitle, count, minutes, started }: {
  title: string; themeTitle: string; count: number; minutes: number; started: boolean;
}) {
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
    <div className="vui">
      <ExamHeader />
      <main className="exam-desktop">
        <Icon name="desktop-computer" />
        <h1>Questa prova si fa al computer</h1>
        <p>{started ? 'Hai cominciato questa verifica su un computer: puoi continuarla solo lì. Le risposte sono salvate in quel browser.'
          : 'La verifica si svolge a schermo intero, che su un telefono o un tablet non è disponibile.'}</p>
        {!started && <p>Apri lo stesso link da un computer con mouse o trackpad: quello della scuola o quello di casa.</p>}
        <section className="v-group">
          <h2>{title}</h2>
          <p>{themeTitle} · {count} {count === 1 ? 'esercizio' : 'esercizi'}{minutes ? ` · ${minutes} minuti` : ''}</p>
          <input className="v-field" aria-label="Link della verifica" value={window.location.href} readOnly onFocus={(event) => event.currentTarget.select()} />
          <button type="button" className="primary" onClick={() => void copyLink()}><Icon name="copy" /> Copia il link</button>
          <p role="status">{copy || 'Mandatelo per e-mail o in chat.'}</p>
        </section>
      </main>
    </div>
  );
}

/** Mostra le regole del link e raccoglie il nome prima di chiedere lo schermo intero. */
export function ExamInstructions({ title, themeTitle, config, exercises, hasEr, world, seb, busy, error, onStart }: {
  title: string; themeTitle: string; config: Verifica; exercises: readonly Exercise[];
  hasEr: boolean; world: boolean; seb: boolean; busy: boolean; error: string; onStart(name: string): void;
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
      ['expand', <>La prova si svolge <strong>a schermo intero</strong>. Se esci, passi a un’altra finestra o ricarichi la pagina, la prova si copre e l’uscita <strong>si registra</strong> con l’ora e la durata. Il docente la vede nel riepilogo.</>],
    ] as const),
    [hasEr ? 'entity-relationship' : 'table', <>
      {hasEr ? 'Puoi consultare la traccia, lo schema ER e il modello logico.' : 'Puoi consultare la traccia e il modello logico.'} Il resto del sito resta chiuso fino alla fine.
    </>],
    ...(world ? [
      ['shield-check', <>Il file .seb contiene il mondo della verifica nel link di avvio. Il mondo si carica in memoria in questa scheda e il sito non lo invia a un server. Il browser può conservare il link nella cronologia.</>],
      ['terminal-window', <>Le query si salvano nel profilo di Safe Exam Browser che stai usando. Quando chiudi l’app potresti perdere l’accesso al tentativo. Se cade la rete, continua nella stessa scheda senza ricaricarla.</>],
    ] as const : [
      ['terminal-window', <>Le query si salvano in questo browser mentre scrivi.{!seb && ' Se la pagina si chiude, riapri lo stesso link qui e riprendi da dove eri.'} Se cade la rete, non ricaricare la pagina: continua nella stessa scheda.</>],
    ] as const),
    ...(config.feedback === 'f' ? [] : [
      ['circle-check', <><strong>Verifica</strong> controlla se il risultato è corretto.{config.feedback === 't' && ' Se la verifica non dà un esito corretto, compare anche il risultato atteso, che resta visibile per quell’esercizio.'} Il docente vede quante volte hai premuto «Verifica» per ogni esercizio.</>],
    ] as const),
    ['download', <>Alla fine scarichi il <strong>file della prova</strong> e lo consegni come dice il docente.{seb && ' Controlla che il file sia salvato prima di chiudere Safe Exam Browser.'}</>],
  ] as const;

  return (
    <div className="vui">
      <ExamHeader themeTitle={themeTitle} />
      <main className="exam-page">
        <p className="exam-kicker">Verifica</p>
        <h1>{title}</h1>
        <dl className="exam-facts">
          <div><dt>Esercizi</dt><dd>{count}<small>{config.mode === 'f' ? 'nello stesso ordine per tutti' : `per la tua prova${breakdown ? ` (${breakdown})` : ''}`}</small></dd></div>
          <div><dt>Tempo</dt><dd>{config.minutes ? `${config.minutes} min` : 'Libero'}<small>{config.minutes ? 'da quando cominci' : 'senza limite'}</small></dd></div>
          <div><dt>Suggerimenti</dt><dd>{HINT_SHORT[config.hints]}<small>{config.hints === 'n' ? 'durante la prova' : 'senza costo'}</small></dd></div>
          <div><dt>Punti</dt><dd>{points}<small>{FEEDBACK_TIMING[config.feedback]}</small></dd></div>
        </dl>
        {selection.missing > 0 && <p className="v-callout" data-tone="warning" role="status" style={{ marginBottom: 32 }}>
          <Icon name="triangle-exclamation" />
          <span>{count === 0 ? 'Gli esercizi richiesti non sono disponibili. Chiedi al docente un nuovo link.' :
            `Esercizi mancanti rispetto al link del docente: ${selection.missing}. Puoi svolgere quelli disponibili.`}</span>
        </p>}
        <section className="v-section" aria-labelledby="exam-before-title">
          <h2 className="v-label" id="exam-before-title">Prima di cominciare</h2>
          <ul className="v-group exam-before">
            {instructions.map(([icon, text]) => (
              <li className="v-row" key={icon}><Icon name={icon} /><p>{text}</p></li>
            ))}
          </ul>
        </section>
        {count > 0 && (
          <form className="v-group v-group-strong exam-start" aria-labelledby="exam-start-title" onSubmit={(event) => {
            event.preventDefault();
            if (valid && !busy) onStart(name.trim());
          }}>
            <h2 id="exam-start-title" className="v-sr-only">Chi sei</h2>
            <label htmlFor="exam-student">Nome e cognome</label>
            <input id="exam-student" className="v-field" autoComplete="name" maxLength={world ? 200 : undefined} placeholder={world ? undefined : "Luke Skywalker"} value={name}
              onChange={(event) => setName(event.target.value)} aria-describedby="exam-name-info" />
            <p id="exam-name-info">Il nome resta solo in questo browser e nel file della prova, e {config.minutes ? 'il tempo parte' : 'la prova comincia'} quando premi il pulsante.</p>
            {seb && <p className="v-callout" data-tone="success"><Icon name="shield-check" /><span>Sei in Safe Exam Browser: la prova non chiede lo schermo intero.</span></p>}
            <button type="submit" className="primary" disabled={!valid || busy}><Icon name="expand" /> {seb ? 'Comincia la prova' : 'Comincia a schermo intero'}</button>
            {error && <p role="alert">{error}</p>}
          </form>
        )}
      </main>
    </div>
  );
}
