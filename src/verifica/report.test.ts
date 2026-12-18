/** Verifica il contenuto del documento .docx della prova corretta e il file che ne risulta. */
import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, test } from 'vitest';
import type { Exercise } from '../themes/contract.ts';
import type { GradedAnswer, GradedExam } from './regrade.ts';
import { buildStudentReport, dedent, reportFileName, reportText, type Block } from './report.ts';
import { reportBlob } from './reportDocx.ts';

const exercises = [
  { id: 'ex-001', difficulty: 'facile', title: 'Tutti i brani', prompt: 'Elenca i brani.', expectedQuery: 'SELECT * FROM brani' },
  { id: 'ex-002', difficulty: 'medio', title: 'Gli artisti', prompt: 'Elenca gli artisti.', expectedQuery: 'SELECT nome FROM artisti' },
  { id: 'ex-003', difficulty: 'difficile', title: 'Le playlist', prompt: 'Conta le playlist.', expectedQuery: 'SELECT COUNT(*) FROM playlist' },
] as Exercise[];

const answer = (query: string, verdict: string, points = 0, message?: string): GradedAnswer => ({ query, verdict, points, auto: points, ...(message ? { message } : {}) });

function row(overrides: { close?: GradedAnswer[]; final?: GradedAnswer[] | null; scadenza?: boolean; registro?: GradedExam['file']['registro'] } = {}): GradedExam {
  const close = overrides.close ?? [answer('SELECT * FROM brani', 'corretto', 10), answer('SELECT nome FROM artisti', 'corretto', 20), answer('SELECT COUNT(*) FROM playlist', 'corretto', 30)];
  const final = overrides.final ?? null;
  return {
    exam: { titolo: 'Verifica sui join', tema: 'musica', impronta: 'abc', config: { mode: 'f', feedback: 'f', threshold: 60 } },
    theme: { manifest: { title: 'Musica in streaming' } },
    exercises,
    reproducible: true,
    mismatch: false,
    maximum: 60,
    threshold: 36,
    close,
    final,
    file: {
      studente: 'Rossi Mario',
      inizio: '2026-12-17T09:00:00Z',
      scadenza: null,
      chiusura: { at: '2026-12-17T09:50:00Z', motivo: overrides.scadenza ? 'scadenza' : 'consegna' },
      sblocco: final ? { at: '2026-12-17T10:00:00Z' } : null,
      chiusuraFinale: final ? { at: '2026-12-17T10:20:00Z', motivo: 'consegna' } : null,
      esercizi: exercises.map(e => ({ id: e.id, suggerimenti: 1, verifiche: 0 })),
      registro: overrides.registro ?? [],
    },
  } as unknown as GradedExam;
}

const report = (r: GradedExam, solutions = false, signature?: Parameters<typeof buildStudentReport>[1]['signature'], warnings: Parameters<typeof buildStudentReport>[1]['warnings'] = []) =>
  reportText(buildStudentReport(r, { solutions, signature, warnings }));

test('prova tutta corretta: intestazione, punti, percentuale, voto e campi finali', () => {
  const text = report(row());
  expect(text).toContain('Verifica sui join');
  expect(text).toContain('Studente: Rossi Mario');
  expect(text).toContain('Mondo: Musica in streaming');
  expect(text).toContain('Esercizio 2 · Gli artisti');
  expect(text).toContain('Difficoltà media · vale 20 punti');
  expect(text).toContain('Esito: corretta · 30 punti su 30');
  expect(text).toContain('Punti: 60 su 60 · 100 % · voto indicativo 10');
  expect(text).toContain('Suggerimenti usati: 3');
  expect(text).toMatch(/Valutazione\nVoto\nGiudizio$/);
  expect(text).not.toContain('Una soluzione');
});

test('risposte sbagliate, con errore SQL, interrotte e vuote, con e senza soluzioni', () => {
  const r = row({ close: [answer('SELECT 1', 'sbagliato'), answer('SELEC nome', 'errore', 0, 'near "SELEC": syntax error'), answer('', 'vuoto')] });
  const text = report(r);
  expect(text).toContain('Esito: sbagliata, il risultato non è quello richiesto · 0 punti su 10');
  expect(text).toContain('Esito: errore SQL · 0 punti su 20');
  expect(text).toContain('Messaggio di SQLite: near "SELEC": syntax error');
  expect(text).toContain('Nessuna query.');
  expect(text).toContain('Punti: 0 su 60 · 0 % · voto indicativo 2');
  expect(text).not.toContain('SELECT nome FROM artisti');
  const withSolutions = report(r, true);
  expect(withSolutions).toContain('Una soluzione\nSELECT nome FROM artisti');
  expect(report(row({ close: [answer('SELECT 1', 'tempo'), ...row().close.slice(1)] }))).toContain('interrotta, la query impiegava troppo tempo');
});

test('tempo scaduto e prova sbloccata: due risposte e due punteggi', () => {
  expect(report(row({ scadenza: true }))).toContain('tempo scaduto alle');
  const r = row({
    close: [answer('SELECT 1', 'sbagliato'), answer('SELECT nome FROM artisti', 'corretto', 20), answer('', 'vuoto')],
    final: [answer('SELECT * FROM brani', 'corretto', 10), answer('SELECT nome FROM artisti', 'corretto', 20), answer('SELECT 3', 'sbagliato')],
  });
  const text = report(r, true);
  expect(text).toContain('Sblocco: prova ripresa senza limite di tempo alle');
  expect(text).toContain('Risposta alla chiusura');
  expect(text).toContain('Risposta finale, dopo lo sblocco');
  expect(text).toContain('Punti alla chiusura: 20 su 60 · 33 % · voto indicativo 4+');
  expect(text).toContain('Punti finali, dopo lo sblocco: 30 su 60 · 50 % · voto indicativo 5+');
  // Esercizio 2 corretto in entrambe: nessuna soluzione; esercizi 1 e 3: la soluzione c’è.
  expect(text.match(/Una soluzione/g)).toHaveLength(2);
});

test('firma, avvisi sugli orari, uscite e note della ricorrezione', () => {
  const registro = [
    { tipo: 'inizio', at: '2026-12-17T09:00:00Z' },
    { tipo: 'uscita', at: '2026-12-17T09:10:00Z', durata: 63 },
    { tipo: 'uscita', at: '2026-12-17T09:20:00Z', durata: 20 },
    { tipo: 'ricarica', at: '2026-12-17T09:30:00Z' },
    { tipo: 'incolla', at: '2026-12-17T09:31:00Z', caratteri: 12 },
  ];
  const signed = report(row({ registro }), false, 'valida', ['futuro', 'durata']);
  expect(signed).toContain('Firma: valida. La firma è valida');
  expect(signed).toContain('Avvisi sugli orari: orari nel futuro, durata oltre il tempo');
  expect(signed).toContain('Uscite: 2, della durata di 1 min 3 s e 20 s; in tutto 1 min 23 s fuori dalla prova');
  expect(signed).toContain('Ricariche della pagina: 1');
  expect(signed).toContain('Incolla: 1');
  expect(report(row(), false, 'non-controllata')).toContain('Firma: da controllare. Il file è firmato, ma la firma non è stata controllata.');
  const unsigned = report(row());
  expect(unsigned).not.toContain('Firma:');
  expect(unsigned).toContain('Avvisi sugli orari: nessuno');
  expect(unsigned).toContain('Uscite: nessuna');
  expect(report(row({ scadenza: true }))).toContain('Note della ricorrezione: tempo scaduto');
});

test('nome del file senza caratteri non ammessi', () => {
  expect(reportFileName('Verifica: join/1', 'Rossi  Mario')).toBe('Verifica join 1-Rossi Mario.docx');
  expect(reportFileName('', '')).toBe('verifica-studente.docx');
});

test('il file .docx è un archivio con il documento e il nome dello studente', async () => {
  const blocks: Block[][] = [buildStudentReport(row(), { solutions: true, warnings: [] }), buildStudentReport(row(), { solutions: false, warnings: [] })];
  const blob = await reportBlob(blocks, 'Verifica sui join');
  const dir = mkdtempSync(join(tmpdir(), 'report-'));
  const path = join(dir, 'prova.docx');
  writeFileSync(path, Buffer.from(await blob.arrayBuffer()));
  const xml = execFileSync('unzip', ['-p', path, 'word/document.xml'], { encoding: 'utf8' });
  expect(xml).toContain('Rossi Mario');
  expect(xml).toContain('w:pageBreakBefore');
  expect(xml).toContain('Courier New');
});

test('le soluzioni perdono il rientro del codice dei temi', () => {
  expect(dedent('\n    SELECT nome\n      FROM pianeti\n     WHERE id = 1\n  ')).toBe('SELECT nome\n FROM pianeti\nWHERE id = 1');
  expect(dedent('SELECT 1')).toBe('SELECT 1');
});

test('punti parziali: motivo sotto la risposta e nota quando il docente li cambia', () => {
  const partial = {
    fraction: 0.8090909090909091,
    columns: { matched: 1, expected: 1, actual: 1 },
    rows: { common: 8, expected: 10, actual: 12, truncated: false },
    order: null,
  };
  const close = [
    answer('SELECT * FROM brani', 'corretto', 10),
    { query: 'SELECT nome FROM artisti WHERE 1', verdict: 'sbagliato', points: 16, auto: 16, partial },
    { query: 'SELECT COUNT(*) FROM playlist WHERE 0', verdict: 'sbagliato', points: 25, auto: 20, partial: { ...partial, order: { inOrder: 6, common: 8 } } },
  ];
  const text = report(row({ close }));
  expect(text).toContain('Esito: sbagliata, il risultato non è quello richiesto · 16 punti su 20');
  expect(text).toContain('Punti parziali: colonne giuste 1 su 1, righe giuste 8 su 10 e 4 righe in più.');
  expect(text).toContain('Punti parziali: colonne giuste 1 su 1, righe giuste 8 su 10 e 4 righe in più, 6 righe giuste su 8 nell’ordine richiesto.');
  expect(text).toContain('Punti cambiati dal docente; il sito ne aveva calcolati 20.');
  expect(text).toContain('Punti: 51 su 60 · 85 % · voto indicativo');
});
