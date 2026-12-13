/** Pagina docente per leggere e ricorreggere localmente i file della classe. */
import { useRef, useState } from 'react';
import { Icon } from '../icons/Icon.tsx';
import './verifica.css';
import { engine } from '../sql/browser.ts';
import type { Theme } from '../themes/contract.ts';
import { sqlGrader } from './grading.ts';
import { csvRows, readExamFile, regradeExam, type GradedExam } from './regrade.ts';

const total = (answers: GradedExam['close']) => answers.reduce((n, a) => n + a.points, 0);
const time = (s: string) => new Date(s).toLocaleString('it-IT');
const count = (row: GradedExam, tipo: string) => row.file.registro.filter(e => e.tipo === tipo).length;
const outside = (row: GradedExam) => row.file.registro.filter(e => e.tipo === 'uscita').reduce((n, e) => n + (e.durata ?? 0), 0);
const notes = (r: GradedExam) => [r.file.sblocco && `sbloccata ${time(r.file.sblocco.at)}`, r.file.chiusura.motivo === 'scadenza' && 'tempo scaduto', r.mismatch && 'punti del file diversi dal ricalcolo', r.exam.config.mode === 'e' && (r.reproducible ? 'estrazione confermata' : 'estrazione non riproducibile')].filter(Boolean).join(' · ');

/** Carica più prove, mostra gli esiti e offre l’esportazione della tabella. */
export function RegradePage({ themes }: { themes: Theme[] }) {
  const [rows, setRows] = useState<GradedExam[]>([]);
  const [errors, setErrors] = useState<{ name: string; reason: string }[]>([]);
  const [progress, setProgress] = useState('');
  const [opened, setOpened] = useState<string>();
  const busy = useRef(false);
  const load = async (files: FileList | File[]) => {
    if (busy.current) return;
    busy.current = true;
    const next = [...rows];
    const rejected = [...errors];
    const list = Array.from(files);
    for (let i = 0; i < list.length; i++) {
      const file = list[i];
      setProgress(`Ricorrezione: ${i + 1} di ${list.length} (${file.name})…`);
      try {
        const loaded = await readExamFile(file, themes);
        if (next.length && loaded.exam.impronta !== next[0].exam.impronta) throw new Error('Il file è di un’altra prova.');
        if (next.some(r => r.file.studente.trim().toLocaleLowerCase('it-IT') === loaded.file.studente.trim().toLocaleLowerCase('it-IT') && r.file.inizio === loaded.file.inizio)) throw new Error('È già presente una prova con questo nome e la stessa ora di inizio.');
        const script = await loaded.theme.loadDatabaseScript();
        next.push(await regradeExam(loaded, sqlGrader(engine, { key: loaded.exam.tema, script })));
        setRows([...next]);
      } catch (error) {
        rejected.push({ name: file.name, reason: error instanceof Error ? error.message : 'Impossibile leggere o correggere il file.' });
        setErrors([...rejected]);
      }
    }
    setProgress('');
    busy.current = false;
  };
  const rowKey = (r: GradedExam) => `${r.file.studente}\n${r.file.inizio}`;
  const sorted = [...rows].sort((a, b) => a.file.studente.localeCompare(b.file.studente, 'it'));
  const download = () => {
    const data = [['Studente', 'Alla chiusura', 'Finale', 'Massimo', 'Soglia', 'Uscite', 'Fuori (secondi)', 'Ricariche', 'Incolla', 'Aiuti', 'Inizio', 'Chiusura', 'Chiusura finale', 'Note'], ...sorted.map(r => [r.file.studente, total(r.close), r.final ? total(r.final) : '', r.maximum, r.threshold, count(r, 'uscita'), outside(r), count(r, 'ricarica'), count(r, 'incolla'), r.file.esercizi.reduce((n, e) => n + e.suggerimenti, 0), time(r.file.inizio), time(r.file.chiusura.at), r.file.chiusuraFinale ? time(r.file.chiusuraFinale.at) : '', notes(r)])];
    const url = URL.createObjectURL(new Blob([csvRows(data)], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a'); link.href = url; link.download = 'prove-classe.csv'; link.click(); URL.revokeObjectURL(url);
  };
  return <main className="page docente-page">
    <h2>Correggi le prove</h2>
    <div className="regrade-top"><section className="zaino-scheda regrade-drop" onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); void load(e.dataTransfer.files); }}>
      <h3>Trascina qui i file della classe</h3><p>Oppure scegli i file. Restano sul tuo computer: il sito li legge nel browser e riesegue le query.</p>
      <label>Scegli i file <input type="file" accept=".json,application/json" multiple disabled={!!progress} onChange={e => { if (e.target.files) void load(e.target.files); e.target.value = ''; }} /></label>
    </section><section className="zaino-scheda"><h3>La prova</h3>{rows[0] ? <><p>{rows[0].exam.titolo || 'Verifica'} · {rows[0].theme.manifest.title}</p><p>Impronta: {rows[0].exam.impronta} · soglia: {rows[0].exam.config.threshold}%</p></> : <p>Carica i file: la prova si riconosce dal primo.</p>}</section></div>
    <p role="status">{progress}</p>
    {rows.length > 0 && <section className="zaino-scheda regrade-class"><h3>La classe</h3><p>{rows.length} prove ricorrette · {errors.length} file non accettati</p><button type="button" className="primary" onClick={download}><Icon name="table" /> Esporta CSV</button><div className="table-scroll"><table className="catalog-table"><thead><tr><th>Studente</th><th>Alla chiusura</th><th>Finale</th><th>Esercizi</th><th>Uscite</th><th>Fuori</th><th>Ricariche</th><th>Incolla</th><th>Aiuti</th><th>Note</th></tr></thead><tbody>{sorted.map(r => <tr key={rowKey(r)}><td><button type="button" aria-expanded={opened === rowKey(r)} onClick={() => setOpened(opened === rowKey(r) ? undefined : rowKey(r))}>{r.file.studente}</button></td><td>{total(r.close)} / {r.maximum} (soglia {r.threshold})</td><td>{r.final ? total(r.final) : '—'}</td><td><span aria-label={(r.final ?? r.close).map((a, i) => `${i + 1}: ${a.verdict}`).join(', ')}>{(r.final ?? r.close).map((a, i) => <span key={i} aria-hidden="true" className={`regrade-mark regrade-mark-${a.verdict}`} />)}</span></td><td>{count(r, 'uscita')}</td><td>{outside(r)} s</td><td>{count(r, 'ricarica')}</td><td>{count(r, 'incolla')}</td><td>{r.file.esercizi.reduce((n, e) => n + e.suggerimenti, 0)}</td><td>{notes(r)}</td></tr>)}</tbody></table></div>
    {sorted.filter(r => rowKey(r) === opened).map(r => <div className="regrade-detail" key={rowKey(r)}><h4>{r.file.studente} · le query, rieseguite</h4><p>Inizio: {time(r.file.inizio)} · chiusura: {time(r.file.chiusura.at)}{r.file.chiusuraFinale && ` · chiusura finale: ${time(r.file.chiusuraFinale.at)}`}</p>{r.close.map((a, i) => <div key={i}><strong>{r.exercises[i].title}: {a.verdict} · {a.points} punti alla chiusura</strong><pre className="regrade-query">{a.query}</pre>{r.final && <><strong>Finale: {r.final[i].verdict} · {r.final[i].points} punti</strong><pre className="regrade-query">{r.final[i].query}</pre></>}</div>)}{r.mismatch && <p>Il file dichiarava {r.file.punteggio.allaChiusura} punti alla chiusura; ricalcolati: {total(r.close)}. Conta il ricalcolo.{r.final && ` Finale dichiarato: ${r.file.punteggio.finale}; ricalcolato: ${total(r.final)}.`}</p>}<h4>Registro</h4><ul>{r.file.registro.map((e, i) => <li key={i}>{time(e.at)} · {e.tipo}{e.esercizio && ` · ${e.esercizio}`}{e.durata !== undefined && ` · ${e.durata} s`}{e.segnali && ` · ${e.segnali.join(', ')}`}{e.caratteri !== undefined && ` · ${e.caratteri} caratteri`}{e.suggerimento !== undefined && ` · suggerimento ${e.suggerimento}`}{e.esito && ` · ${e.esito}`}{e.seb !== undefined && ` · ${e.seb ? 'SEB' : 'browser'}`}</li>)}</ul></div>)}
    </section>}
    {errors.length > 0 && <section className="notice notice-error"><h3><Icon name="triangle-exclamation" /> File non accettati</h3><ul>{errors.map((e, i) => <li key={i}><strong>{e.name}</strong>: {e.reason}</li>)}</ul></section>}
    <p>Esiti e punti si ricalcolano rieseguendo le query: quelli scritti nel file non contano. Il registro, invece, è quello del file: uno studente potrebbe averlo ritoccato.</p>
  </main>;
}
