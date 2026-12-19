/** Pagina docente per leggere e ricorreggere localmente i file della classe. */
import { useEffect, useMemo, useRef, useState, type DragEvent } from 'react';
import { REWARD } from '../points/points.ts';
import { guardHashRoute } from '../routing/useHashRoute.ts';
import { Icon } from '../icons/Icon.tsx';
import './verifica.css';
import { examGroupKey } from './selection.ts';
import type { Theme } from '../themes/contract.ts';
import { LogRows } from './ExamSummary.tsx';
import { checksLabel, feedbackActivity } from './feedback.ts';
import { checkSignatures, csvRows, withOverrides, type GradedAnswer, type GradedExam, type SignatureStatus } from './regrade.ts';
import { collectExamFiles, loadRegradeWorld, regradeEntries, regradeEntryKey, type RegradeEntry, type RegradeError } from './regradeImport.ts';
import { formatGrade, LOWEST_GRADE, percentage, suggestedGrade } from './grade.ts';
import { buildLlmExport, llmFileName, llmStudentLabel } from './llmExport.ts';
import { pointsReason, regradeNotes, SIGNATURE, VERDICT } from './regradeLabels.ts';
import { buildStudentReport, reportFileName } from './report.ts';
import { normalizePassword } from './signature.ts';
import { TIME_WARNING_LABEL, timeWarnings, type TimeWarning } from './timeWarnings.ts';
import { Stepper } from './ui.tsx';
import { PasswordField } from './PasswordField.tsx';

const CLOCK = new Intl.DateTimeFormat('it-IT', { hour: 'numeric', minute: '2-digit' });
const SIGNAL: Record<string, string> = { 'schermo-intero': 'schermo intero', fuoco: 'cambio di finestra', scheda: 'scheda nascosta' };
type FileEvent = GradedExam['file']['registro'][number];

const total = (answers: GradedExam['close']) => answers.reduce((n, a) => n + a.points, 0);
/** Punteggio pieno, senza punti parziali: è quello che il file dichiara. */
const fullTotal = (answers: GradedExam['close']) => answers.reduce((n, a) => n + (a.verdict === 'corretto' ? a.auto : 0), 0);
type Phase = 'close' | 'final';
const LEAVE_QUESTION = 'Hai cambiato i punti di alcune risposte. Le modifiche sono salvate solo in questa pagina e vanno perse se la lasci. Vuoi lasciare la pagina?';
const rowKey = regradeEntryKey;
/** Chiave di una risposta nelle modifiche del docente: prova, studente, momento ed esercizio. */
const overrideKey = (r: GradedExam, phase: Phase, index: number) => `${rowKey(r)}\n${phase}\n${r.exercises[index].id}`;
/** Esercizi con i punti cambiati dal docente, per il CSV: «2 (6 → 8); 3 finale (0 → 5)». */
const changesOf = (r: GradedExam) => (['close', 'final'] as const).flatMap(phase => (phase === 'close' ? r.close : r.final ?? [])
  .map((a, i) => a.points === a.auto ? '' : `${i + 1}${phase === 'final' ? ' finale' : ''} (${a.auto} → ${a.points})`)).filter(Boolean).join('; ');
const percentOf = (r: GradedExam, answers: GradedExam['close']) => percentage(total(answers), r.maximum);
const gradeOf = (r: GradedExam, answers: GradedExam['close']) => formatGrade(suggestedGrade(total(answers), r.maximum, r.threshold));
const time = (s: string) => new Date(s).toLocaleString('it-IT');
const clock = (s: string) => CLOCK.format(new Date(s));
const count = (row: GradedExam, tipo: string) => row.file.registro.filter(e => e.tipo === tipo).length;
const outside = (row: GradedExam) => row.file.registro.filter(e => e.tipo === 'uscita').reduce((n, e) => n + (e.durata ?? 0), 0);
const hintsOf = (row: GradedExam) => row.file.esercizi.reduce((n, e) => n + e.suggerimenti, 0);
const shortNotes = (r: GradedExam) => [r.file.sblocco && `sbloccata alle ${clock(r.file.sblocco.at)}`, r.file.chiusura.motivo === 'scadenza' && 'tempo scaduto', r.mismatch && 'punti del file diversi dal ricalcolo', r.exam.config.mode === 'e' && (r.reproducible ? 'estrazione confermata' : 'estrazione non riproducibile')].filter(Boolean).join(' · ');
/** Scarica un file creato nel browser, senza inviarlo in rete. */
function save(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  URL.revokeObjectURL(url);
}
const seconds = (s: number) => s < 60 ? `${s} s` : `${Math.floor(s / 60)} min ${s % 60} s`;

function eventDetail(event: FileEvent, ids: readonly string[]) {
  const exercise = event.esercizio ? `esercizio ${ids.indexOf(event.esercizio) + 1}` : '';
  switch (event.tipo) {
    case 'inizio': return event.seb ? 'in Safe Exam Browser' : 'nel browser';
    case 'uscita': return [event.segnali?.map(s => Object.hasOwn(SIGNAL, s) ? SIGNAL[s] : s).join(', '), event.durata !== undefined && seconds(event.durata), exercise].filter(Boolean).join(' · ');
    case 'ricarica': return event.durata !== undefined ? `pagina riaperta dopo circa ${seconds(event.durata)}` : 'pagina riaperta';
    case 'incolla': return `${event.caratteri} ${event.caratteri === 1 ? 'carattere' : 'caratteri'} · ${exercise}`;
    case 'aiuto': return `suggerimento ${event.suggerimento} · ${exercise}`;
    case 'verifica': return `${(event.esito && Object.hasOwn(VERDICT, event.esito) ? VERDICT[event.esito] : event.esito ?? '').toLowerCase()} · ${exercise}`;
    case 'sblocco': return 'ripresa senza limite di tempo';
    case 'scaricamento': return 'richiesto il file della prova';
    default: return exercise;
  }
}

const signatureWarning = (status: SignatureStatus | undefined, checked: boolean) =>
  status === 'non-valida' || status === 'mancante' || (checked && status === 'assente');

/** Punti di una risposta, modificabili dal docente da 0 al premio dell’esercizio, con il ripristino di quelli calcolati. */
function PointsEditor({ answer, reward, label, onChange }: { answer: GradedAnswer; reward: number; label: string; onChange(points: number | undefined): void }) {
  const [draft, setDraft] = useState<string | null>(null);
  const changed = answer.points !== answer.auto;
  const commit = (value: string) => {
    setDraft(value);
    const n = Number(value);
    if (value.trim() === '' || !Number.isInteger(n) || n < 0 || n > reward) return;
    onChange(n === answer.auto ? undefined : n);
    setDraft(null);
  };
  return <div className="regrade-points-edit" onBlur={() => setDraft(null)}>
    <Stepper label={label} value={draft ?? String(answer.points)} min={0} max={reward} unit={`su ${reward}`} onChange={commit} />
    {changed && <>
      <span className="regrade-changed">Punti cambiati</span>
      <button type="button" className="v-secondary" onClick={() => { setDraft(null); onChange(undefined); }}>Ripristina {answer.auto}</button>
    </>}
  </div>;
}

/** Una risposta nel dettaglio: esito, punti modificabili, query e motivo dei punti. */
function AnswerView({ answer, reward, title, label, onPoints }: { answer: GradedAnswer; reward: number; title: string; label: string; onPoints(points: number | undefined): void }) {
  const reason = pointsReason(answer);
  return <>
    <header>{title}<span data-verdict={answer.verdict}>{VERDICT[answer.verdict] ?? answer.verdict}</span></header>
    {answer.query.trim() ? <pre className="regrade-query">{answer.query}</pre> : <p>Nessuna query.</p>}
    {answer.copiedValues && <div className="v-callout regrade-copied" data-tone="warning">
      <Icon name="triangle-exclamation" />
      <div>
        <p>Possibili valori copiati. Controlla se la query ricava il risultato dai dati.</p>
        <ul>{answer.copiedValues.map(fragment => <li key={fragment}><code>{fragment}</code></li>)}</ul>
      </div>
    </div>}
    {reason && <p className="regrade-reason">{reason}</p>}
    <PointsEditor answer={answer} reward={reward} label={label} onChange={onPoints} />
  </>;
}

function Detail({ row, signature, warnings, checked, docxDisabled, removeDisabled, onDocx, onRemove, onClose, onPoints }: {
  row: GradedExam; signature?: SignatureStatus; warnings: TimeWarning[]; checked: boolean; docxDisabled: boolean; removeDisabled: boolean; onDocx(): void; onRemove(): void; onClose(): void;
  onPoints(phase: Phase, index: number, points: number | undefined): void;
}) {
  const { file } = row;
  const ids = file.esercizi.map(e => e.id);
  const ended = file.chiusuraFinale ?? file.chiusura;
  return <>
    <header className="v-sheet-head">
      <div style={{ flex: 1 }}>
        <h2 id="regrade-detail-title">{file.studente}</h2>
        <p>Cominciata alle {clock(file.inizio)} · {file.chiusura.motivo === 'scadenza' ? 'tempo scaduto' : 'consegnata'} alle {clock(ended.at)} · <strong style={{ color: 'var(--color-text)' }}>{total(row.final ?? row.close)} su {row.maximum}</strong></p>
      </div>
      <button type="button" className="v-secondary" disabled={docxDisabled} onClick={onDocx}><Icon name="download" /> Scarica .docx</button>
      <button type="button" className="v-secondary" disabled={removeDisabled} onClick={onRemove}>Rimuovi</button>
      <button type="button" className="v-secondary" onClick={onClose}>Chiudi</button>
    </header>
    <div className="v-sheet-body regrade-sheet">
      {signature && <p className="v-callout" data-tone={signatureWarning(signature, checked) ? 'warning' : signature === 'valida' ? 'success' : undefined} style={{ marginBottom: 24 }}>
        <Icon name="file-contract" /><span><strong>Firma: {SIGNATURE[signature].label.toLowerCase()}.</strong> {SIGNATURE[signature].text}</span></p>}
      {warnings.length > 0 && <p className="v-callout" data-tone="warning" style={{ marginBottom: 24 }}><Icon name="clock" />
        <span><strong>Orari da controllare: {warnings.map(w => TIME_WARNING_LABEL[w]).join(', ')}.</strong> Sono indizi di un orologio spostato, non prove: confronta con l’ora di consegna su Classroom.</span></p>}
      {row.mismatch && <p className="v-callout" data-tone="warning" style={{ marginBottom: 24 }}><Icon name="triangle-exclamation" />
        <span>Il file dichiarava {file.punteggio.allaChiusura} punti alla chiusura; ricalcolati: {fullTotal(row.close)}. Conta il ricalcolo.{row.final && ` Finale dichiarato: ${file.punteggio.finale}; ricalcolato: ${fullTotal(row.final)}.`} I punti del file e quelli ricalcolati non comprendono i punti parziali.</span></p>}
      <section>
        <h3>Le query, rieseguite</h3>
        {row.close.map((answer, i) => {
          const reward = REWARD[row.exercises[i].difficulty];
          const title = `${i + 1} · ${row.exercises[i].title}`;
          const activity = feedbackActivity(row, i);
          return <div className="regrade-answer" key={i}>
            <AnswerView answer={answer} reward={reward} title={row.final ? `${title} · alla chiusura` : title}
              label={`Punti dell’esercizio ${i + 1}${row.final ? ' alla chiusura' : ''}`} onPoints={points => onPoints('close', i, points)} />
            {row.final && <div className="regrade-final">
              <AnswerView answer={row.final[i]} reward={reward} title="Finale" label={`Punti finali dell’esercizio ${i + 1}`}
                onPoints={points => onPoints('final', i, points)} />
            </div>}
            {activity && <p>{checksLabel(activity.checks)}{row.final && ' in tutto'} · Tabella attesa vista: {activity.seen ? 'sì' : 'no'}</p>}
          </div>;
        })}
      </section>
      <section>
        <h3>Registro</h3>
        <LogRows events={file.registro} detail={(i) => eventDetail(file.registro[i], ids)} />
      </section>
    </div>
  </>;
}

/** Carica più prove, mostra gli esiti e offre l’esportazione della tabella. */
export function RegradePage({ themes }: { themes: Theme[] }) {
  const [entries, setEntries] = useState<RegradeEntry[]>([]);
  const [world, setWorld] = useState<Theme>();
  const rows = entries.flatMap(entry => entry.row ? [entry.row] : []);
  const pending = entries.filter(entry => !entry.row);
  const [selectedExam, setSelectedExam] = useState('');
  const [errors, setErrors] = useState<RegradeError[]>([]);
  const [progress, setProgress] = useState('');
  const [opened, setOpened] = useState<string>();
  const [over, setOver] = useState(false);
  const [password, setPassword] = useState('');
  const [signatures, setSignatures] = useState<{ entries: RegradeEntry[]; password: string; statuses?: SignatureStatus[] }>();
  const [now, setNow] = useState(() => Date.now());
  const [solutions, setSolutions] = useState(false);
  const [docxBusy, setDocxBusy] = useState(false);
  const [docxError, setDocxError] = useState('');
  const [includeNames, setIncludeNames] = useState(false);
  const [llmBusy, setLlmBusy] = useState(false);
  const [llmError, setLlmError] = useState('');
  const [overrides, setOverrides] = useState<ReadonlyMap<string, number>>(new Map());
  const operation = useRef<AbortController | null>(null);
  const nextLlmIndex = useRef(new Map<string, number>());
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLButtonElement | null>(null);
  useEffect(() => () => {
    operation.current?.abort();
    operation.current = null;
  }, []);

  const load = async (files: File[], worldFile?: File) => {
    if (operation.current || docxBusy || llmBusy || (!files.length && !worldFile)) return;
    const controller = new AbortController();
    const { signal } = controller;
    operation.current = controller;
    setIncludeNames(false);
    setLlmError('');
    setProgress(worldFile ? `Controllo del mondo (${worldFile.name})…` : 'Lettura dei file della prova…');
    try {
      const loaded = await collectExamFiles(files, entries, signal);
      const nextWorld = worldFile ? await loadRegradeWorld(worldFile, entries, signal) : world;
      const corrected = await regradeEntries(loaded.entries, themes, nextWorld, signal, setProgress);
      signal.throwIfAborted();
      setEntries(corrected.entries.map(entry => {
        if (!entry.row || entry.llmIndex !== undefined) return entry;
        const key = examGroupKey(entry.parsed.exam);
        const index = nextLlmIndex.current.get(key) ?? 0;
        nextLlmIndex.current.set(key, index + 1);
        return { ...entry, llmIndex: index };
      }));
      setWorld(nextWorld);
      setErrors([...loaded.rejected, ...corrected.rejected]);
      setNow(Date.now());
    } catch (error) {
      if (!signal.aborted) setErrors([{ name: worldFile?.name ?? files[0]?.name ?? '', reason: error instanceof Error ? error.message : 'Impossibile leggere o correggere il file.' }]);
    } finally {
      if (operation.current === controller) {
        setProgress('');
        operation.current = null;
      }
    }
  };

  function remove(key: string) {
    closeDetail();
    setEntries(current => current.filter(entry => entry.key !== key));
    setOverrides(current => new Map([...current].filter(([answer]) => !answer.startsWith(`${key}\n`))));
    setIncludeNames(false);
  }

  const hasOverrides = overrides.size > 0;
  // Intercetta i cambi di hash prima che il router smonti la ricorrezione.
  useEffect(() => {
    if (!hasOverrides) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    const release = guardHashRoute(next =>
      (next.page === 'docente' && next.tab === 'correggi') || window.confirm(LEAVE_QUESTION));
    window.addEventListener('beforeunload', warn);
    return () => {
      window.removeEventListener('beforeunload', warn);
      release();
    };
  }, [hasOverrides]);
  const effective = (r: GradedExam) => withOverrides(r, (phase, i) => overrides.get(overrideKey(r, phase, i)));
  const setPoints = (r: GradedExam, phase: Phase, index: number, points: number | undefined) => setOverrides(current => {
    const next = new Map(current);
    if (points === undefined) next.delete(overrideKey(r, phase, index));
    else next.set(overrideKey(r, phase, index), points);
    return next;
  });
  const secret = normalizePassword(password);
  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => {
      checkSignatures(entries.map(entry => entry.parsed), secret, window.crypto.subtle, controller.signal)
        .then(statuses => { if (!controller.signal.aborted) setSignatures({ entries, password: secret, statuses }); })
        .catch(() => { if (!controller.signal.aborted) setSignatures({ entries, password: secret }); });
    }, 300);
    return () => { controller.abort(); clearTimeout(timer); };
  }, [entries, secret]);
  const result = signatures?.entries === entries && signatures.password === secret ? signatures : undefined;
  const current = result?.statuses;
  const checking = entries.length > 0 && !result;
  const signatureOf = (r: GradedExam) => current?.[entries.findIndex(entry => entry.row === r)];
  const warningsByKey = useMemo(() => {
    const corrected = entries.filter(entry => entry.row);
    const warnings = timeWarnings(corrected.map(({ parsed: { file, exam } }) => ({
      file, minutes: exam.config.minutes, impronta: examGroupKey(exam),
    })), now);
    return new Map(corrected.map((entry, index) => [entry.key, warnings[index]]));
  }, [entries, now]);
  const warningsOf = (r: GradedExam) => warningsByKey.get(rowKey(r)) ?? [];
  const checked = secret !== '';
  const exams = new Map<string, GradedExam>();
  for (const row of rows) {
    const key = examGroupKey(row.exam);
    if (!exams.has(key)) exams.set(key, row);
  }
  const activeExam = exams.has(selectedExam) ? selectedExam : exams.keys().next().value;
  const classRows = rows.filter(r => examGroupKey(r.exam) === activeExam);
  // Gli identificativi seguono il caricamento, così quelli già esportati restano validi anche se si aggiungono file.
  const llmLabels = new Map(entries.flatMap(({ row, llmIndex }) =>
    row && llmIndex !== undefined ? [[row, llmStudentLabel(llmIndex)] as const] : []));
  const sorted = [...classRows].sort((a, b) => a.file.studente.localeCompare(b.file.studente, 'it'));
  const visibleSignatures = sorted.map(signatureOf);
  const wrongPassword = checked && visibleSignatures.includes('non-valida') && !visibleSignatures.includes('valida');
  const openedRow = sorted.find(r => rowKey(r) === opened);
  const download = () => {
    if (checking || progress || !sorted.length) return;
    const width = Math.max(...sorted.map(r => r.close.length));
    const anyFinal = sorted.some(r => r.final);
    const showActivity = sorted[0]?.exam.config.feedback !== 'f';
    const exerciseHeads = Array.from({ length: width }, (_, i) => {
      const label = `Es. ${i + 1}`;
      return [label, `Motivo ${label}`, ...(anyFinal ? [`${label} finale`, `Motivo ${label} finale`] : []),
        ...(showActivity ? [`Verifiche ${label}`, `Tabella attesa vista ${label}`] : [])];
    }).flat();
    const answerCells = (answer: GradedAnswer | undefined) => [answer?.points ?? '', answer ? pointsReason(answer) ?? '' : ''];
    const exerciseCells = (r: GradedExam) => [...Array(width).keys()].flatMap(i => {
      const close = answerCells(r.close[i]);
      const activity = feedbackActivity(r, i);
      return [...close, ...(anyFinal ? answerCells(r.final?.[i]) : []),
        ...(showActivity ? [activity?.checks ?? '', activity ? (activity.seen ? 'Sì' : 'No') : ''] : [])];
    });
    const data = [['Studente', 'Alla chiusura', 'Finale', 'Massimo', 'Soglia', 'Percentuale alla chiusura', 'Voto indicativo alla chiusura', 'Percentuale finale', 'Voto indicativo finale', ...exerciseHeads, 'Punti cambiati dal docente', 'Uscite', 'Fuori (secondi)', 'Ricariche', 'Incolla', 'Aiuti', 'Inizio', 'Chiusura', 'Chiusura finale', 'Note', 'Firma', 'Avvisi', 'Identificativo LLM'], ...sorted.map(original => {
      const r = effective(original);
      return [r.file.studente, total(r.close), r.final ? total(r.final) : '', r.maximum, r.threshold, percentOf(r, r.close), gradeOf(r, r.close), r.final ? percentOf(r, r.final) : '', r.final ? gradeOf(r, r.final) : '', ...exerciseCells(r), changesOf(r), count(r, 'uscita'), outside(r), count(r, 'ricarica'), count(r, 'incolla'), hintsOf(r), time(r.file.inizio), time(r.file.chiusura.at), r.file.chiusuraFinale ? time(r.file.chiusuraFinale.at) : '', regradeNotes(r), SIGNATURE[signatureOf(original) ?? 'non-controllata'].csv, warningsOf(original).map(w => TIME_WARNING_LABEL[w]).join('; '), llmLabels.get(original) ?? ''];
    })];
    save(new Blob([csvRows(data)], { type: 'text/csv;charset=utf-8' }), exams.size > 1 ? `prove-classe-${sorted[0].exam.impronta}.csv` : 'prove-classe.csv');
  };
  // La libreria del .docx si scarica solo alla prima richiesta.
  const downloadDocx = async (list: GradedExam[], name: string) => {
    if (docxDisabled || list.length === 0) return;
    setDocxBusy(true);
    setDocxError('');
    try {
      const { reportBlob } = await import('./reportDocx.ts');
      const blocks = list.map(r => buildStudentReport(effective(r), { solutions, signature: signatureOf(r), warnings: warningsOf(r) }));
      save(await reportBlob(blocks, list[0].exam.titolo || 'Verifica'), reportFileName(list[0].exam.titolo, name));
    } catch {
      setDocxError('Il sito non è riuscito a creare il documento .docx. Riprova; se l’errore si ripete, ricarica la pagina e carica di nuovo i file delle prove.');
    } finally {
      setDocxBusy(false);
    }
  };
  const docxDisabled = checking || !!progress || docxBusy;
  const llmDisabled = checking || !!progress || llmBusy;
  const downloadLlm = async () => {
    const row = classRows[0];
    if (!row || llmDisabled) return;
    setLlmBusy(true);
    setLlmError('');
    try {
      const schema = await row.theme.loadSchema();
      const markdown = buildLlmExport(classRows, schema, includeNames, classRows.map(row => llmLabels.get(row)));
      save(new Blob([markdown], { type: 'text/markdown;charset=utf-8' }), llmFileName(row.exam.titolo, includeNames));
    } catch {
      setLlmError('Il sito non è riuscito a creare il file Markdown. Riprova.');
    } finally {
      setLlmBusy(false);
    }
  };
  const drop = (event: DragEvent) => {
    event.preventDefault();
    setOver(false);
    void load(Array.from(event.dataTransfer.files));
  };
  const closeDetail = () => dialog.current?.close();
  const first = activeExam ? exams.get(activeExam) : undefined;
  const config = first?.exam.config;
  const importDisabled = !!progress || docxBusy || llmBusy;
  const fileInput = (label: string, primary: boolean) => (
    <label className={`button ${primary ? 'primary' : 'v-secondary'}`}>
      <Icon name="file-import" /> {label}
      <input type="file" className="v-sr-only" accept=".json,application/json" multiple disabled={importDisabled}
        onChange={e => { if (e.target.files) void load(Array.from(e.target.files)); e.target.value = ''; }} />
    </label>
  );

  return <main className="page docente-page regrade vui">
    <h2 className="v-sr-only">Correggi le prove</h2>
    {first && config && <div className="regrade-head">
      <div>
        <h2>{first.exam.titolo || 'Verifica'} <span>· {first.theme.manifest.title}</span></h2>
        <p>{config.mode === 'f' ? `${first.exercises.length} esercizi uguali per tutti` : `${first.exercises.length} esercizi estratti per studente`}
          {' · '}{config.minutes ? `${config.minutes} minuti` : 'senza limite di tempo'}
          {' · '}il 6 vale {first.threshold} punti su {first.maximum} · impronta <span className="v-mono">{first.exam.impronta}</span></p>
        <p>Il voto indicativo è una proposta: 0 punti valgono {LOWEST_GRADE}, i punti del 6 valgono 6 e il massimo vale 10. Fra questi valori il voto cresce in proporzione ai punti ed è arrotondato al quarto di voto.</p>
        <p>Alle risposte sbagliate il sito assegna punti parziali, calcolati confrontando il risultato della query con quello atteso. Puoi cambiare i punti di ogni risposta nel dettaglio dello studente; le modifiche restano solo in questa pagina e vengono salvate nel CSV e nei documenti .docx.</p>
      </div>
      <div className="regrade-actions">
        {fileInput('Aggiungi file', false)}
        <button type="button" className="v-secondary" disabled={docxDisabled} onClick={() => void downloadDocx(sorted, 'classe')}><Icon name="download" /> Scarica .docx della classe</button>
        <button type="button" className="primary" disabled={checking || !!progress} onClick={download}><Icon name="download" /> Esporta CSV</button>
        <button type="button" className="v-secondary" disabled={llmDisabled} aria-describedby="regrade-llm-help"
          onClick={() => void downloadLlm()}><Icon name="download" /> Esporta per un LLM</button>
      </div>
      <div>
        <label className="regrade-llm-names"><input type="checkbox" checked={includeNames} disabled={llmDisabled}
          aria-describedby="regrade-llm-help"
          onChange={event => setIncludeNames(event.target.checked)} /> Includi i nomi degli studenti</label>
        {first.exam.mondo
          ? <p id="regrade-llm-help">Il Markdown include lo schema del mondo e le soluzioni. Prima di condividerlo, controlla consegne, schema, query e messaggi di errore: possono contenere dati personali o istruzioni estranee, anche se nascondi i nomi.</p>
          : <p id="regrade-llm-help">Il file contiene le soluzioni attese ed è riservato al docente. Controlla le query e i messaggi di errore prima di condividerlo. Possono contenere dati personali anche quando i nomi sono nascosti.</p>}
        {llmError && <p role="alert">{llmError}</p>}
      </div>
    </div>}

    {exams.size > 1 && <div className="v-group">
      <div className="v-row v-row-wide">
        <label htmlFor="regrade-exam">Verifica da visualizzare</label>
        <select id="regrade-exam" className="v-field" value={activeExam} onChange={e => {
          setSelectedExam(e.target.value);
          setIncludeNames(false);
          setLlmError('');
        }}>
          {[...exams].map(([id, row]) => <option key={id} value={id}>{row.exam.titolo || 'Verifica'} · {row.theme.manifest.title} · {row.exam.impronta}{row.exam.mondo && ` · mondo ${row.exam.mondo.impronta.slice(0, 12)}`}</option>)}
        </select>
      </div>
    </div>}

    {!first && <section className={`regrade-drop`} data-over={over}
      onDragOver={e => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={drop}>
      <Icon name="file-import" />
      <h2>Trascina qui i file della classe</h2>
      <p>Sono i file .json che gli studenti scaricano alla fine della prova. Il sito li legge nel tuo browser, senza inviarli in rete, e riesegue le query.</p>
      {fileInput('Scegli i file', true)}
    </section>}

    <section className="v-group" aria-labelledby="regrade-world-title">
      <div className="v-row v-row-wide">
        <div className="v-row-main">
          <h3 className="v-row-title" id="regrade-world-title">File del mondo</h3>
          <p className="v-row-meta">Ogni prova di un mondo del docente richiede il file .json originale del mondo. Abbinalo usando l’impronta indicata qui sotto.</p>
          {world && <p className="v-row-meta">{world.manifest.title} · <span className="v-mono">{world.manifest.id.slice('docente-'.length)}</span></p>}
        </div>
        <label className="button v-secondary">
          <Icon name="file-import" /> {world ? 'Sostituisci il file del mondo' : 'Carica il file del mondo'}
          <input type="file" className="v-sr-only" accept=".json,application/json" disabled={importDisabled}
            onChange={event => {
              const file = event.target.files?.[0];
              if (file) void load([], file);
              event.target.value = '';
            }} />
        </label>
      </div>
      {pending.length > 0 && <div className="v-row">
        <div className="v-row-main">
          <h3 className="v-row-title">In attesa del mondo</h3>
          <ul className="regrade-waiting">
            {pending.map(entry => {
              const { exam, file } = entry.parsed;
              const status = current?.[entries.indexOf(entry)] ?? 'non-controllata';
              return <li key={entry.key}>
                <span>{file.studente} · {exam.titolo || 'Verifica'} · {exam.mondo?.titolo} · {SIGNATURE[status].label}</span>
                <span className="v-mono">{exam.mondo?.impronta}</span>
                <button type="button" className="v-secondary" disabled={importDisabled} onClick={() => remove(entry.key)}>Rimuovi</button>
              </li>;
            })}
          </ul>
        </div>
      </div>}
    </section>

    <section className="regrade-password" aria-label="Firma dei file">
      <div className="v-group">
        <div className="v-row v-row-wide">
          <PasswordField id="regrade-password" label="Password di firma" icon={<Icon name="file-contract" />}
            autoComplete="off" value={password} onChange={e => setPassword(e.target.value)}
            help="Se hai creato la prova con una password di firma, scrivila qui per controllare la firma di ogni file. Il sito non salva la password." />
        </div>
      </div>
    </section>

    {rows.length > 0 && <div className="v-group">
      <div className="v-row">
        <div className="v-row-main"><span className="v-row-title" id="regrade-solutions">Soluzioni nei documenti .docx</span>
          <span className="v-row-meta">Se attivi questa opzione, sotto ogni risposta non corretta il documento mostra una query che risolve l’esercizio. Se restituisci i documenti agli studenti, lascia l’opzione disattivata.</span></div>
        <button type="button" className="v-switch" role="switch" aria-checked={solutions} aria-labelledby="regrade-solutions"
          onClick={() => setSolutions(!solutions)} />
      </div>
    </div>}

    {docxError && <p className="v-callout" data-tone="warning" role="alert"><Icon name="triangle-exclamation" /><span>{docxError}</span></p>}

    {wrongPassword && <p className="v-callout" data-tone="warning" role="alert"><Icon name="triangle-exclamation" />
      <span>Nessuna firma risulta valida: ricontrolla la password di firma.</span></p>}

    {result && !current && <p className="v-callout" data-tone="warning" role="alert">
      <Icon name="triangle-exclamation" /><span>Il browser non ha completato il controllo delle firme. Puoi esportare i risultati con le firme da controllare.</span></p>}

    <p className="v-note" role="status" style={{ margin: 0 }}>{progress || (checking ? 'Controllo delle firme…' : docxBusy ? 'Preparazione del documento .docx…' : llmBusy ? 'Preparazione del file Markdown…' : '')}</p>

    {progress && <button type="button" className="v-secondary" onClick={() => operation.current?.abort()}>Annulla caricamento</button>}

    {errors.length > 0 && <div className="v-callout regrade-errors" data-tone="warning" role="alert">
      <Icon name="triangle-exclamation" />
      <div>
        <strong>{errors.length === 1 ? '1 file non accettato' : `${errors.length} file non accettati`}</strong>
        <ul>{errors.map((e, i) => <li key={i}><span className="v-mono" style={{ color: 'inherit' }}>{e.name}</span>: {e.reason}</li>)}</ul>
      </div>
    </div>}

    {rows.length > 0 && <section className="v-group" aria-labelledby="regrade-class-title"
      onDragOver={e => e.preventDefault()} onDrop={drop}>
      <div className="regrade-class-head">
        <h3 id="regrade-class-title">La classe</h3>
        <p>{sorted.length} {sorted.length === 1 ? 'prova ricorretta' : 'prove ricorrette'}</p>
      </div>
      <div className="regrade-table">
        <table>
          <thead><tr>
            <th scope="col">Studente</th><th scope="col" className="regrade-number">Punti</th><th scope="col" className="regrade-number">Percentuale</th>
            <th scope="col" className="regrade-number">Voto indicativo</th><th scope="col">Esercizi</th>
            {config?.feedback !== 'f' && <th scope="col">Verifiche per esercizio</th>}
            <th scope="col" className="regrade-number">Uscite</th><th scope="col" className="regrade-number">Fuori</th>
            <th scope="col" className="regrade-number">Ricariche</th><th scope="col" className="regrade-number">Incolla</th>
            <th scope="col" className="regrade-number">Aiuti</th><th scope="col">Firma</th><th scope="col">Note</th>
          </tr></thead>
          <tbody>{sorted.map(r => {
            const key = rowKey(r);
            const exits = count(r, 'uscita');
            const away = outside(r);
            const pastes = count(r, 'incolla');
            const warnings = warningsOf(r);
            const fixedValues = [...r.close, ...(r.final ?? [])].some(answer => answer.copiedValues?.length);
            const note = [shortNotes(r), ...warnings.map(w => TIME_WARNING_LABEL[w]), fixedValues && 'Valori fissi da controllare'].filter(Boolean).join(' · ');
            const signature = signatureOf(r);
            const e = effective(r);
            const edited = changesOf(e) !== '';
            return <tr key={key} aria-current={opened === key ? 'true' : undefined}>
              <td><button type="button" className="regrade-student" aria-haspopup="dialog" aria-expanded={opened === key} onClick={(event) => {
                opener.current = event.currentTarget;
                setOpened(key);
                dialog.current?.showModal();
              }}>{r.file.studente}</button>
                <button type="button" className="regrade-docx" disabled={docxDisabled} aria-label={`Scarica il .docx di ${r.file.studente}`}
                title="Scarica .docx" onClick={() => void downloadDocx([r], r.file.studente)}><Icon name="download" /></button>
                <small className="regrade-student-label">{llmLabels.get(r)}</small></td>
              <td className="regrade-points">{total(e.close)}{e.final && ` → ${total(e.final)}`}<small> / {r.maximum}</small>
                {edited && <span className="regrade-changed" title="Punti cambiati dal docente">cambiati</span>}</td>
              <td className="regrade-number">{percentOf(e, e.close)} %{e.final && ` → ${percentOf(e, e.final)} %`}</td>
              <td className="regrade-grade">{gradeOf(e, e.close)}{e.final && ` → ${gradeOf(e, e.final)}`}</td>
              <td><span className="regrade-marks" role="img" aria-label={(r.final ?? r.close).map((a, i) => `${i + 1} ${(VERDICT[a.verdict] ?? a.verdict).toLowerCase()}`).join(', ')}>
                {(r.final ?? r.close).map((a, i) => <span key={i} className={`regrade-mark regrade-mark-${a.verdict}`} />)}</span></td>
              {config?.feedback !== 'f' && <td><ul className="regrade-exercise-activity">
                {r.file.esercizi.map((entry, i) => {
                  const activity = feedbackActivity(r, i);
                  return activity && <li key={entry.id}>Es. {i + 1} · {checksLabel(activity.checks)}{activity.seen && ' · tabella attesa vista'}</li>;
                })}
              </ul></td>}
              <td className="regrade-number" data-warning={exits > 0}>{exits}</td>
              <td className="regrade-number">{away ? seconds(away) : '—'}</td>
              <td className="regrade-number" data-warning={count(r, 'ricarica') > 0}>{count(r, 'ricarica')}</td>
              <td className="regrade-number" data-warning={pastes > 0}>{pastes}</td>
              <td className="regrade-number">{hintsOf(r)}</td>
              <td className="regrade-signature" data-warning={signatureWarning(signature, checked)}>{checking ? '…' : SIGNATURE[signature ?? 'non-controllata'].label}</td>
              <td className="regrade-notes" data-warning={r.mismatch || (r.exam.config.mode === 'e' && !r.reproducible) || warnings.length > 0 || fixedValues}>{note || '—'}</td>
            </tr>;
          })}</tbody>
        </table>
      </div>
    </section>}

    <p className="v-note" style={{ margin: 0 }}>{rows.length
      ? 'Il sito ricalcola esiti e punti rieseguendo le query e ignora quelli scritti nel file. Il registro delle uscite invece viene letto dal file, che lo studente potrebbe aver modificato.'
      : 'Puoi caricare file di più verifiche e scegliere quale visualizzare.'}</p>

    <dialog ref={dialog} className="v-sheet vui" aria-labelledby="regrade-detail-title"
      onClose={() => { setOpened(undefined); opener.current?.focus(); }}
      onClick={(event) => { if (event.target === dialog.current) closeDetail(); }}>
      {openedRow && <Detail row={effective(openedRow)} onPoints={(phase, i, points) => setPoints(openedRow, phase, i, points)} signature={signatureOf(openedRow)} warnings={warningsOf(openedRow)} checked={checked}
        docxDisabled={docxDisabled} removeDisabled={importDisabled} onRemove={() => remove(rowKey(openedRow))} onDocx={() => void downloadDocx([openedRow], openedRow.file.studente)} onClose={closeDetail} />}
    </dialog>
  </main>;
}
