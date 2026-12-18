/**
 * Contenuto del documento .docx con la prova corretta di uno studente. Il
 * modulo non dipende dalla libreria che scrive il file: produce blocchi
 * semplici, che `reportDocx.ts` trasforma in un documento Word e che i test
 * leggono come testo.
 */
import { REWARD } from '../points/points.ts';
import { feedbackActivity } from './feedback.ts';
import { formatGrade, LOWEST_GRADE, percentage, suggestedGrade } from './grade.ts';
import type { GradedAnswer, GradedExam, SignatureStatus } from './regrade.ts';
import { overrideNote, pointsReason, regradeNotes, SIGNATURE } from './regradeLabels.ts';
import { TIME_WARNING_LABEL, type TimeWarning } from './timeWarnings.ts';

/** Colore di un pezzo di testo: verde per le risposte corrette, rosso per gli errori e le correzioni. */
export type Tone = 'ok' | 'ko' | 'muted';
/** Un pezzo di testo con il suo aspetto. */
export type Run = { text: string; bold?: boolean; italic?: boolean; mono?: boolean; tone?: Tone };
/** Un blocco del documento; un gruppo non si spezza fra due pagine, se ci sta in una. */
export type Block =
  | { kind: 'title'; text: string }
  | { kind: 'heading'; text: string }
  | { kind: 'subheading'; text: string }
  | { kind: 'text'; runs: Run[] }
  | { kind: 'code'; text: string; tone?: Tone }
  | { kind: 'fields'; labels: string[] }
  | { kind: 'group'; blocks: Block[] };

/** Scelte del docente e dati che la pagina di ricorrezione calcola fuori dalla prova. */
export type ReportOptions = { solutions: boolean; signature?: SignatureStatus; warnings: readonly TimeWarning[] };

const DAY = new Intl.DateTimeFormat('it-IT', { day: 'numeric', month: 'long', year: 'numeric' });
const CLOCK = new Intl.DateTimeFormat('it-IT', { hour: 'numeric', minute: '2-digit' });
const day = (s: string) => DAY.format(new Date(s));
const clock = (s: string) => CLOCK.format(new Date(s));
/** Elenco all’italiana: «a, b e c». */
const listing = (items: string[]) => items.length > 1 ? `${items.slice(0, -1).join(', ')} e ${items[items.length - 1]}` : items.join('');
const seconds = (s: number) => s < 60 ? `${s} s` : `${Math.floor(s / 60)} min ${s % 60} s`;

const DIFFICULTY = { facile: 'facile', medio: 'media', difficile: 'difficile' } as const;

/** Esito scritto a parole, perché si legga anche stampato in bianco e nero. */
const OUTCOME: Record<string, string> = {
  corretto: 'corretta',
  sbagliato: 'sbagliata, il risultato non è quello richiesto',
  errore: 'errore SQL',
  tempo: 'interrotta, la query impiegava troppo tempo',
  vuoto: 'senza risposta',
};

/** Nel documento la firma non controllata non chiede la password, come fa la pagina. */
const signatureText = (status: SignatureStatus) => status === 'non-controllata'
  ? 'Il file è firmato, ma la firma non è stata controllata.'
  : SIGNATURE[status].text;

/** Toglie le righe vuote ai lati e il rientro comune: le query attese sono scritte rientrate nel codice dei temi. */
export function dedent(query: string): string {
  const lines = query.replace(/\r\n?/g, '\n').split('\n');
  while (lines.length && !lines[0].trim()) lines.shift();
  while (lines.length && !lines[lines.length - 1].trim()) lines.pop();
  const indents = lines.slice(1).filter(l => l.trim()).map(l => l.length - l.trimStart().length);
  const common = Math.min(...indents, Infinity);
  const first = lines[0]?.trimStart() ?? '';
  const rest = lines.slice(1).map(l => l.slice(Number.isFinite(common) ? common : 0));
  // La prima riga di solito parte subito dopo l’apice: il rientro delle altre è relativo a lei.
  return [first, ...rest].join('\n');
}

const text = (...runs: Run[]): Block => ({ kind: 'text', runs });
const pair = (label: string, value: string, tone?: Tone): Block => text({ text: `${label}: `, bold: true }, { text: value, tone });
const total = (answers: readonly GradedAnswer[]) => answers.reduce((n, a) => n + a.points, 0);

function score(row: GradedExam, answers: readonly GradedAnswer[]): string {
  const points = total(answers);
  const grade = formatGrade(suggestedGrade(points, row.maximum, row.threshold));
  return `${points} su ${row.maximum} · ${percentage(points, row.maximum)} % · voto indicativo ${grade}`;
}

function answerBlocks(label: string, answer: GradedAnswer, reward: number): Block[] {
  const blocks: Block[] = [text({ text: label, bold: true })];
  blocks.push(answer.query.trim() ? { kind: 'code', text: answer.query } : text({ text: 'Nessuna query.', italic: true }));
  const tone: Tone = answer.verdict === 'corretto' ? 'ok' : 'ko';
  blocks.push(text(
    { text: 'Esito: ', bold: true },
    { text: OUTCOME[answer.verdict] ?? answer.verdict, bold: true, tone },
    { text: ` · ${answer.points} punti su ${reward}`, tone },
  ));
  const reason = pointsReason(answer);
  // Dopo i due punti il motivo prosegue la frase, con la minuscola.
  if (reason) blocks.push(text({ text: 'Punti parziali: ', tone: 'ko' }, { text: reason[0].toLowerCase() + reason.slice(1), tone: 'ko' }));
  const note = overrideNote(answer);
  if (note) blocks.push(text({ text: note, tone: 'muted' }));
  if (answer.message) blocks.push(text({ text: 'Messaggio di SQLite: ', tone: 'ko' }, { text: answer.message, mono: true, tone: 'ko' }));
  return blocks;
}

/** Costruisce i blocchi del documento di uno studente. */
export function buildStudentReport(row: GradedExam, options: ReportOptions): Block[] {
  const { file } = row;
  const blocks: Block[] = [
    { kind: 'title', text: row.exam.titolo || 'Verifica' },
    pair('Studente', file.studente),
    pair('Mondo', row.theme.manifest.title),
    pair('Data', `${day(file.inizio)} · cominciata alle ${clock(file.inizio)} · ${file.chiusura.motivo === 'scadenza' ? 'tempo scaduto' : 'consegnata'} alle ${clock(file.chiusura.at)}`),
  ];
  if (file.sblocco && file.chiusuraFinale) {
    blocks.push(pair('Sblocco', `prova ripresa senza limite di tempo alle ${clock(file.sblocco.at)} e chiusa alle ${clock(file.chiusuraFinale.at)}`));
  }
  if (options.signature) {
    blocks.push(pair('Firma', `${SIGNATURE[options.signature].label.toLowerCase()}. ${signatureText(options.signature)}`));
  }

  blocks.push({ kind: 'heading', text: 'Esercizi' });
  row.exercises.forEach((exercise, i) => {
    const reward = REWARD[exercise.difficulty];
    const close = row.close[i];
    const final = row.final?.[i];
    const group: Block[] = [
      { kind: 'subheading', text: `Esercizio ${i + 1} · ${exercise.title}` },
      text({ text: `Difficoltà ${DIFFICULTY[exercise.difficulty]} · vale ${reward} punti`, tone: 'muted' }),
      text({ text: exercise.prompt }),
      ...answerBlocks(final ? 'Risposta alla chiusura' : 'Risposta', close, reward),
    ];
    if (final) group.push(...answerBlocks('Risposta finale, dopo lo sblocco', final, reward));
    const activity = feedbackActivity(row, i);
    if (activity) group.push(pair(final ? 'Verifiche in tutto' : 'Verifiche', String(activity.checks)),
      pair('Tabella attesa vista', activity.seen ? 'sì' : 'no'));
    const wrong = close.verdict !== 'corretto' || (final && final.verdict !== 'corretto');
    if (options.solutions && wrong) {
      group.push(text({ text: 'Una soluzione', bold: true, tone: 'ko' }), { kind: 'code', text: dedent(exercise.expectedQuery), tone: 'ko' });
    }
    blocks.push({ kind: 'group', blocks: group });
  });

  const exits = file.registro.filter(e => e.tipo === 'uscita');
  const away = exits.reduce((n, e) => n + (e.durata ?? 0), 0);
  const count = (tipo: string) => file.registro.filter(e => e.tipo === tipo).length;
  const notes = regradeNotes(row);
  const summary: Block[] = [{ kind: 'heading', text: 'Riepilogo' }];
  if (row.final) {
    summary.push(pair('Punti alla chiusura', score(row, row.close)), pair('Punti finali, dopo lo sblocco', score(row, row.final)));
  } else {
    summary.push(pair('Punti', score(row, row.close)));
  }
  summary.push(
    text({ text: `Il 6 vale ${row.threshold} punti. Il voto indicativo è una proposta calcolata dal sito. A 0 punti corrisponde ${LOWEST_GRADE}, ai punti del 6 corrisponde 6 e al massimo corrisponde 10; fra questi valori il voto cresce in proporzione ai punti ed è arrotondato al quarto di voto.`, tone: 'muted' }),
    pair('Uscite', exits.length
      ? `${exits.length}, della durata di ${listing(exits.map(e => e.durata === undefined ? 'durata non registrata' : seconds(e.durata)))}; in tutto ${seconds(away)} fuori dalla prova`
      : 'nessuna'),
    pair('Ricariche della pagina', String(count('ricarica'))),
    pair('Incolla', String(count('incolla'))),
    pair('Suggerimenti usati', String(file.esercizi.reduce((n, e) => n + e.suggerimenti, 0))),
    pair('Avvisi sugli orari', options.warnings.length ? options.warnings.map(w => TIME_WARNING_LABEL[w]).join(', ') : 'nessuno'),
    pair('Note della ricorrezione', notes || 'nessuna'),
  );
  blocks.push({ kind: 'group', blocks: summary });
  blocks.push({ kind: 'group', blocks: [{ kind: 'heading', text: 'Valutazione' }, { kind: 'fields', labels: ['Voto', 'Giudizio'] }] });
  return blocks;
}

/** Testo semplice dei blocchi, una riga per paragrafo: per i test e per cercare nel documento. */
export function reportText(blocks: readonly Block[]): string {
  return blocks.map(block => {
    switch (block.kind) {
      case 'title': case 'heading': case 'subheading': case 'code': return block.text;
      case 'text': return block.runs.map(r => r.text).join('');
      case 'fields': return block.labels.join('\n');
      case 'group': return reportText(block.blocks);
    }
  }).join('\n');
}

/** Nome di file ammesso nei sistemi più comuni: `<titolo o "verifica">-<nome>.docx`. */
export function reportFileName(title: string, name: string): string {
  const clean = (s: string) => [...s.normalize('NFC')].map(c => c.charCodeAt(0) < 32 ? ' ' : c).join('').replace(/[\\/:*?"<>|]+/g, ' ').replace(/\s+/g, ' ').trim().replace(/^\.+/, '');
  const base = `${clean(title) || 'verifica'}-${clean(name) || 'studente'}`;
  return `${base.slice(0, 120)}.docx`;
}
