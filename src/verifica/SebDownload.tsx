/** Configurazione e scaricamento del file Safe Exam Browser dalla pagina del docente. */
import { useState, type FormEvent } from 'react';
import { Icon } from '../icons/Icon.tsx';
import { makeSebFile } from './seb.ts';
import { PasswordField } from './PasswordField.tsx';

/** Chiede le password di apertura e di uscita per il solo scaricamento corrente. */
export function SebDownload({ link }: { link: string }) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [openingPassword, setOpeningPassword] = useState('');
  const [downloads, setDownloads] = useState(0);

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
      // Il compositore smonta il modulo quando cambia il link o si lascia la pagina.
      if (!form.isConnected) return;
      const url = URL.createObjectURL(file);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = 'verifica-sql-academy.seb';
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
      anchor.click();
      setDownloads(count => count + 1);
      setOpeningPassword(password);
    } catch {
      setMessage('Impossibile creare il file .seb. Apri SQL Academy in HTTPS o su localhost e riprova.');
    } finally {
      setBusy(false);
    }
  }

  return <form className="verifica-seb-form" onSubmit={download} autoComplete="off">
    <fieldset key={downloads}>
      <PasswordField id="seb-opening" name="seb-opening" label="Password di apertura"
        autoComplete="new-password" required disabled={!link || busy}
        help="La dai alla classe all’inizio della prova. Se la perdi, scarica un file nuovo."
        onFocus={() => setOpeningPassword('')} />
      <PasswordField id="seb-quit" name="seb-quit" label="Password di uscita"
        autoComplete="new-password" placeholder="Facoltativa" disabled={!link || busy}
        help="Serve se la prova si blocca. Se la lasci vuota, lo studente esce da SEB con il pulsante del riepilogo." />
    </fieldset>
    <button type="submit" className="primary" disabled={!link || busy}><Icon name="download" /> Scarica il file .seb</button>
    {message && <p className="v-callout" data-tone="error" role="alert">{message}</p>}
    {openingPassword && <p className="v-callout" data-tone="success" role="status"><span>Password di apertura appena usata: <strong>{openingPassword}</strong></span></p>}
  </form>;
}
