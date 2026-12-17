/** Configurazione e scaricamento del file Safe Exam Browser dalla pagina del docente. */
import { useState, type FormEvent } from 'react';
import { Icon } from '../icons/Icon.tsx';
import { makeSebFile } from './seb.ts';

/** Chiede le password di apertura e di uscita per il solo scaricamento corrente. */
export function SebDownload({ link }: { link: string }) {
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

  return <form className="verifica-seb-form" onSubmit={download} autoComplete="off">
    <fieldset disabled={!link || busy}>
      <label htmlFor="seb-opening">Password di apertura</label>
      <input id="seb-opening" className="v-field" name="seb-opening" type="password" autoComplete="new-password" aria-describedby="seb-opening-help" required
        onFocus={() => setOpeningPassword('')} />
      <p id="seb-opening-help">La dai alla classe all’inizio della prova. Se la perdi, scarica un file nuovo.</p>
      <label htmlFor="seb-quit">Password di uscita</label>
      <input id="seb-quit" className="v-field" name="seb-quit" type="password" autoComplete="new-password" placeholder="Facoltativa"
        aria-describedby="seb-quit-help" />
      <p id="seb-quit-help">Serve solo se la prova si blocca. Se non la imposti, lo studente esce da SEB con il pulsante del riepilogo.</p>
      <button type="submit" className="primary"><Icon name="download" /> Scarica il file .seb</button>
    </fieldset>
    {message && <p className="v-callout" data-tone="error" role="alert">{message}</p>}
    {openingPassword && <p className="v-callout" data-tone="success" role="status"><span>Password di apertura appena usata: <strong>{openingPassword}</strong></span></p>}
  </form>;
}
