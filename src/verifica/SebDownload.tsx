/** Configurazione e scaricamento del file Safe Exam Browser dalla pagina del docente. */
import { useState, type FormEvent } from 'react';
import { Icon } from '../icons/Icon.tsx';
import { makeSebFile } from './seb.ts';

/** Chiede le password per il solo scaricamento corrente. */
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

  return <section className="zaino-scheda">
    <h2><Icon name="shield-check" /> Safe Exam Browser</h2>
    <p>Se la scuola usa Safe Exam Browser, distribuisci il file .seb al posto del link.</p>
    <form onSubmit={download} autoComplete="off">
      <fieldset disabled={!link || busy}>
        <label htmlFor="seb-opening">Password di apertura del file</label>
        <input id="seb-opening" name="seb-opening" type="password" autoComplete="new-password" aria-describedby="seb-opening-help" required
          onFocus={() => setOpeningPassword('')} />
        <p id="seb-opening-help" className="hint-text">Scegli una password difficile da indovinare. Comunicala agli studenti all’inizio della prova. Se la perdi, genera un nuovo file.</p>
        <label htmlFor="seb-quit">Password di uscita (facoltativa)</label>
        <input id="seb-quit" name="seb-quit" type="password" autoComplete="new-password" aria-describedby="seb-quit-help" />
        <p id="seb-quit-help" className="hint-text">Tienila a portata di mano durante la prova. Serve per uscire manualmente se la prova si blocca. Se lasci il campo vuoto, resta disponibile il pulsante di uscita nel riepilogo.</p>
        <button type="submit"><Icon name="download" /> Scarica il file per Safe Exam Browser</button>
      </fieldset>
    </form>
    {message && <p role="alert">{message}</p>}
    {openingPassword && <p role="status">Password di apertura appena usata <strong>{openingPassword}</strong></p>}
  </section>;
}
