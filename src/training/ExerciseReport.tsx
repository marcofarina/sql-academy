/** Bozze di segnalazione compilate nel browser per e-mail e GitHub. */
import { useId, useRef, useState } from 'react';
import { Icon } from '../icons/Icon.tsx';

const MAILBOX = 'info@rainbowbits.cloud';
const GITHUB_ISSUE = 'https://github.com/marcofarina/sql-academy/issues/new';
// Mantiene brevi i link anche per i programmi di posta con limiti più stretti del browser.
const MAX_LINK_LENGTH = 1800;

function mailto(subject: string, body: string): string {
  const fields = new URLSearchParams({ subject, body: body.replace(/\r\n?|\n/g, '\r\n') });
  return `mailto:${MAILBOX}?${fields.toString().replace(/\+/g, '%20')}`;
}

function issueUrl(title: string, body: string): string {
  return `${GITHUB_ISSUE}?${new URLSearchParams({ title, body })}`;
}

/** Apre le bozze con la query dell’editor, che lo studente può scegliere di omettere. */
export function ExerciseReport({ themeId, exerciseId, query }: { themeId: string; exerciseId: string; query: string }) {
  const [includeQuery, setIncludeQuery] = useState(true);
  const hasQuery = query.trim() !== '';
  const sql = hasQuery && includeQuery ? query : '';
  const subject = `SQL Academy · ${themeId}/${exerciseId}`;
  const context = `Tema: ${themeId}\nEsercizio: ${exerciseId}\nVersione del sito: ${__SITE_REVISION__}`;
  const base = `Descrivi il problema e indica cosa ti aspettavi.\n\n${context}`;
  const mailDraft = sql.length <= MAX_LINK_LENGTH ? mailto(subject, sql ? `${base}\n\nQuery:\n${sql}` : base) : '';
  // Il rientro conserva la query come codice anche se contiene righe con delimitatori Markdown.
  const issueDraft = sql.length <= MAX_LINK_LENGTH
    ? issueUrl(subject, sql ? `${base}\n\nQuery:\n\n${sql.replace(/^/gm, '    ')}` : base)
    : '';
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const pasteQuery = !mailDraft || !issueDraft || mailDraft.length > MAX_LINK_LENGTH || issueDraft.length > MAX_LINK_LENGTH;

  return (
    <div className="exercise-report">
      <button type="button" className="exercise-report-open" aria-haspopup="dialog" ref={opener}
        onClick={() => dialog.current?.showModal()}>
        <Icon name="flag" />
        Segnala<span className="visually-hidden"> un problema</span>
      </button>
      <dialog ref={dialog} className="exercise-report-dialog" aria-modal="true" aria-labelledby={titleId}
        onClose={() => opener.current?.focus()}
        onClick={(event) => { if (event.target === event.currentTarget) event.currentTarget.close(); }}>
        <div className="exercise-report-head">
          <Icon name="flag" />
          <h2 id={titleId}>Segnala un problema con questo esercizio</h2>
          <button type="button" className="exercise-report-close" aria-label="Chiudi" onClick={() => dialog.current?.close()}>
            <Icon name="circle-xmark" />
          </button>
        </div>

        <section className="exercise-report-step" aria-labelledby={`${titleId}-cosa`}>
          <h3 id={`${titleId}-cosa`}>1 · Che cosa mandi</h3>
          {hasQuery ? (
            <label className="exercise-report-query">
              <input type="checkbox" checked={includeQuery} onChange={(event) => setIncludeQuery(event.target.checked)} />
              <span>
                <strong>Includi la mia query</strong>
                <code>{query.trim().split('\n')[0]}</code>
                <span className="hint-text">Controllala prima di mandarla e togli eventuali dati personali.</span>
              </span>
            </label>
          ) : (
            <p className="hint-text">L’editor è vuoto: la segnalazione parte senza query.</p>
          )}
          {pasteQuery && (
            <label className="exercise-report-copy">
              La query è troppo lunga per il link. Copia la query qui sotto e incollala nella bozza.
              <textarea readOnly rows={4} value={sql} />
            </label>
          )}
          <p className="hint-text">Tema, esercizio e versione del sito si aggiungono da soli.</p>
        </section>

        <section className="exercise-report-step" aria-labelledby={`${titleId}-come`}>
          <h3 id={`${titleId}-come`}>2 · Come la mandi</h3>
          <div className="exercise-report-ways">
            <div>
              <strong>Per e-mail</strong>
              <p className="hint-text">Si apre il tuo programma di posta. Chi riceve vede il tuo indirizzo.</p>
              <a className="button" href={pasteQuery ? mailto(subject, base) : mailDraft}>Apri una bozza e-mail</a>
            </div>
            <div>
              <strong>Su GitHub</strong>
              <p className="hint-text">Serve un account. Dopo la pubblicazione chiunque può leggere la segnalazione.</p>
              <a className="button" href={pasteQuery ? issueUrl(subject, base) : issueDraft} target="_blank" rel="noreferrer">
                Apri una bozza su GitHub
              </a>
            </div>
          </div>
        </section>

        <p className="exercise-report-foot hint-text">In tutti e due i casi la bozza è tua: niente parte finché non la invii.</p>
      </dialog>
    </div>
  );
}
