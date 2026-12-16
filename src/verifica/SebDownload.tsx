/** Configurazione e scaricamento del file Safe Exam Browser dalla pagina del docente. */
import { useState, type FormEvent } from 'react';
import { Icon } from '../icons/Icon.tsx';
import { makeSebFile } from './seb.ts';

/** Chiede le password per il solo scaricamento corrente, in una riga che si apre. */
export function SebDownload({ link, open, onToggle }: { link: string; open: boolean; onToggle(): void }) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [openingPassword, setOpeningPassword] = useState('');

  async function download(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!link || busy) return;
    const form = event.currentTarget;
    const fields = new FormData(form);
    const password = String(fields.get('seb-opening') ?? '');
    const quit = String(fields.get('seb-quit') ?? '');
    setOpeningPassword('');
    if (!password.trim()) {
      setMessage('Inserisci la password di apertura.');
      return;
    }
    if (quit && password.normalize('NFC') === quit.normalize('NFC')) {
      setMessage('Scegli due password diverse.');
      return;
    }
    setMessage('');
    setBusy(true);
    try {
      const file = await makeSebFile(link, password, quit);
      const url = URL.createObjectURL(file);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = 'verifica-sql-academy.seb';
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
      anchor.click();
      form.reset();
      setOpeningPassword(password);
    } catch {
      setMessage('Impossibile creare il file .seb. Apri SQL Academy in HTTPS o su localhost e riprova.');
    } finally {
      setBusy(false);
    }
  }

  return <section className="v-group">
    <button type="button" className="v-row verifica-seb-toggle" aria-expanded={open} aria-controls="verifica-seb"
      onClick={onToggle}>
      <Icon name="shield-check" />
      <span className="v-row-main">
        <span className="v-row-title">Safe Exam Browser</span>
        <span className="v-row-meta">Un file .seb da distribuire al posto del link</span>
      </span>
      <Icon name="circle-chevron-down" />
    </button>
    <form id="verifica-seb" className="verifica-seb-form" hidden={!open} onSubmit={download} autoComplete="off">
      <p>Dentro SEB lo studente non può uscire dalla prova. Il file si apre con una password che dai alla classe all’inizio.</p>
      <fieldset disabled={!link || busy}>
        <label htmlFor="seb-opening">Password di apertura</label>
        <input id="seb-opening" className="v-field" name="seb-opening" type="password" autoComplete="new-password" aria-describedby="seb-opening-help" required
          onFocus={() => setOpeningPassword('')} />
        <p id="seb-opening-help">Difficile da indovinare. Se la perdi, scarica un file nuovo.</p>
        <label htmlFor="seb-quit">Password di uscita</label>
        <input id="seb-quit" className="v-field" name="seb-quit" type="password" autoComplete="new-password" aria-describedby="seb-quit-help" />
        <p id="seb-quit-help">Facoltativa: serve solo se la prova si blocca. Senza, lo studente esce dal riepilogo.</p>
        <button type="submit" className="v-secondary"><Icon name="download" /> Scarica il file .seb</button>
      </fieldset>
      {!link && <p>Il file si scarica quando la prova è completa.</p>}
      {message && <p className="v-callout" data-tone="error" role="alert">{message}</p>}
      {openingPassword && <p className="v-callout" data-tone="success" role="status"><span>Password di apertura appena usata: <strong>{openingPassword}</strong></span></p>}
    </form>
  </section>;
}
