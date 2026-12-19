/** Ricorrezione v3 sulla build, con gruppi misti, firme ed esportazioni. */
import { execFileSync } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { expect, test, type Page } from '@playwright/test';
import { reduceAttempt, startAttempt } from '../src/verifica/attempt.ts';
import { examFile } from '../src/verifica/examFile.ts';
import { canonicalWorld, identifyWorld, type WorldData } from '../src/verifica/mondo/format.ts';
import { sampleWorld } from '../src/verifica/mondo/world.fixture.ts';
import { examGroupKey, identifyExam } from '../src/verifica/selection.ts';
import { deriveKey } from '../src/verifica/signature.ts';

const password = 'password fittizia della classe';
const baseWorld = { ...sampleWorld, esercizi: [{
  ...sampleWorld.esercizi[0], prompt: 'Mostra i titoli.\n\n````\nEsempio per Ada Prova.',
}] };
const secondWorld = {
  ...sampleWorld, schema: sampleWorld.schema.replaceAll('libri', 'riviste'),
  dati: sampleWorld.dati.replaceAll('libri', 'riviste'),
  esercizi: sampleWorld.esercizi.map(e => ({ ...e, expectedQuery: e.expectedQuery.replaceAll('libri', 'riviste'), tables: ['riviste'] })),
};
const query = 'SELECT titolo FROM libri;';
const fixture = (name: string, value: unknown) => ({
  name: name + '.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(value)),
});
const proofs = (page: Page) => page.locator('input[type=file][multiple]');
const worldInput = (page: Page) => page.locator('input[type=file]:not([multiple])');

async function proof(world: WorldData | undefined, code: string, title: string, name: string, sql: string, seed: number | null = null) {
  const identity = world && await identifyWorld(world, canonicalWorld(world));
  const exam = (await identifyExam(identity?.id ?? 'star-wars', code, title, crypto.subtle))!;
  if (identity) exam.mondo = { impronta: identity.impronta, titolo: identity.data.titolo };
  if (exam.config.signed) exam.chiave = await deriveKey(password, exam, crypto.subtle);
  const exercises = world?.esercizi ?? sampleWorld.esercizi;
  const context = { config: exam.config, exercises };
  const time = Date.UTC(2026, 0, 1, 10);
  const attempt = startAttempt(context, name, !!world, seed, time, 'Browser di prova')!;
  const closed = reduceAttempt(attempt, { tipo: 'consegna',
    risposte: { 'ex-001': { query: sql, esito: sql === query ? 'corretto' : 'sbagliato' } },
  }, time + 1_000, context);
  return JSON.parse((await examFile(closed.attempt, exam, exercises,
    { origin: 'https://sql.rainbowbits.cloud', pathname: '/' }, 'Browser di prova', crypto.subtle))!);
}

async function download(page: Page, button: string, path: string) {
  const ready = page.waitForEvent('download');
  await page.getByRole('button', { name: button, exact: true }).click();
  await (await ready).saveAs(path);
  return path;
}

const csvName = 'Esporta CSV';
const docxName = 'Scarica .docx della classe';
const llmName = 'Esporta per un LLM';
const xml = (path: string) => execFileSync('unzip', ['-p', path, 'word/document.xml'], { encoding: 'utf8' });

test('abbina file misti, controlla le firme, conserva i punti ed esporta ciascun gruppo', async ({ page }, testInfo) => {
  const code = '2.f.0.n.f.60.1';
  const ada = await proof(baseWorld, code, 'Classe A', 'Ada Prova', query);
  const bruno = await proof(baseWorld, code, 'Classe A', 'Bruno Prova', "SELECT 'Il mare' AS titolo;");
  bruno.firma = null;
  const carla = await proof(baseWorld, code, 'Classe A', 'Carla Prova', 'SELECT titolo FROM libri WHERE id = 1;');
  carla.esercizi[0].allaChiusura.query += '\n/*\n`````\nTesto delimitato\n*/';
  carla.registro = [];
  const dario = await proof(secondWorld, code, 'Classe A', 'Dario Prova', 'SELECT titolo FROM riviste;');
  const draw = await proof(baseWorld, '1.e.1.n.f.60.1-0-0.c6', 'Classe B', 'Elia Prova', query, 123);
  const site = await proof(undefined, '1.f.0.n.f.60.1', 'Portale', 'Altra Persona', 'SELECT nome FROM pianeti;');
  const different = { ...baseWorld, descrizione: 'Mondo alterato' };
  const address = structuredClone(ada);
  address.prova.indirizzo += '/segmento-estraneo';
  const title = structuredClone(ada);
  title.studente = 'Titolo Incoerente';
  title.prova.mondo.titolo = 'Titolo diverso';

  await page.goto('/#/docente/correggi');
  await proofs(page).setInputFiles([
    fixture('ada', ada), fixture('bruno', bruno), fixture('carla', carla), fixture('dario', dario), fixture('draw', draw),
    fixture('site', site), fixture('titolo', title), fixture('indirizzo', address), fixture('duplicata', ada),
  ]);
  await expect(page.getByText('In attesa del mondo')).toBeVisible();
  await expect(page.getByText(ada.prova.mondo.impronta, { exact: true })).toHaveCount(5);
  await expect(page.getByText('2 file non accettati')).toBeVisible();
  await page.getByLabel('Password di firma', { exact: true }).fill(password);
  const waiting = page.locator('.regrade-waiting');
  await expect(waiting.getByText(/Ada Prova.*Valida/)).toBeVisible();
  await expect(waiting.getByText(/Bruno Prova.*Mancante/)).toBeVisible();
  await expect(waiting.getByText(/Carla Prova.*File modificato/)).toBeVisible();
  await expect(page.getByRole('row', { name: /Altra Persona/ })).toBeVisible();

  await worldInput(page).setInputFiles(fixture('alterato', different));
  await expect(page.getByText('Il mondo caricato ha un’impronta diversa da quella richiesta.')).toBeVisible();
  await expect(waiting.getByText(/Ada Prova/)).toBeVisible();
  await worldInput(page).setInputFiles(fixture('archivio', baseWorld));
  await expect(page.getByText('Il titolo del mondo nel file della prova è diverso da quello del mondo caricato.')).toBeVisible();
  const picker = page.getByLabel('Verifica da visualizzare');
  await picker.selectOption(examGroupKey(ada.prova));
  await expect(page.getByText('3 prove ricorrette')).toBeVisible();
  await expect(page.getByRole('row', { name: /Bruno Prova/ })).toContainText('Valori fissi da controllare');
  await expect(page.getByRole('row', { name: /Carla Prova/ })).toContainText('registro incoerente');
  await page.getByRole('button', { name: 'Bruno Prova', exact: true }).click();
  const detail = page.getByRole('dialog');
  const points = detail.getByRole('spinbutton', { name: 'Punti dell’esercizio 1' });
  const automatic = Number(await points.inputValue());
  expect(automatic).toBeGreaterThan(0);
  expect(automatic).toBeLessThan(10);
  await points.fill('10');
  await detail.getByRole('button', { name: 'Chiudi', exact: true }).click();
  await expect(page.getByRole('row', { name: /Bruno Prova/ })).toContainText('cambiati');

  const csv = await readFile(await download(page, csvName, testInfo.outputPath('classe-a.csv')), 'utf8');
  expect(csv).toContain(`1 (${automatic} → 10)`);
  expect(csv).toContain('"mancante"');
  expect(csv).toContain('"non valida"');
  expect(csv).toContain('registro incoerente');
  expect(csv).not.toContain('Dario Prova');
  const doc = xml(await download(page, docxName, testInfo.outputPath('classe-a.docx')));
  expect(doc).toContain('Archivio');
  expect(doc).toContain('Punti cambiati dal docente');
  expect(doc).not.toContain('Dario Prova');
  expect(doc).not.toContain('CREATE TABLE');
  const individual = xml(await download(page, 'Scarica il .docx di Bruno Prova', testInfo.outputPath('bruno.docx')));
  expect(individual).toContain('Bruno Prova');
  expect(individual).not.toContain('Carla Prova');
  const md = await readFile(await download(page, llmName, testInfo.outputPath('classe-a.md')), 'utf8');
  expect(md).toContain('CREATE TABLE libri');
  expect(md).toContain(query);
  expect(md).toContain('`````text');
  expect(md).toContain('``````sql');
  expect(md).toContain('[nome omesso]');
  for (const hidden of ['Classe A', 'Ada Prova', 'Carla Prova', 'Dario Prova', 'riviste']) expect(md).not.toContain(hidden);
  const names = page.getByRole('checkbox', { name: 'Includi i nomi degli studenti' });
  await names.check();
  const named = await readFile(await download(page, llmName, testInfo.outputPath('classe-a-con-nomi.md')), 'utf8');
  for (const visible of ['Classe A', 'Ada Prova', 'Bruno Prova', 'Carla Prova']) expect(named).toContain(visible);

  await worldInput(page).setInputFiles(fixture('archivio-omonimo', secondWorld));
  await expect(page.getByText('In attesa del mondo')).toHaveCount(0);
  const newProof = await proof(baseWorld, code, 'Classe A', 'Felice Prova', 'SELECT zeroblob(524289);');
  await proofs(page).setInputFiles([fixture('aggiunta', newProof), fixture('duplicata', bruno)]);
  await expect(page.getByText('4 prove ricorrette')).toBeVisible();
  await expect(page.getByText(/stessa ora di inizio/)).toBeVisible();
  await expect(page.getByRole('row', { name: /Bruno Prova/ })).toContainText('Studente 2');
  await expect(page.getByRole('row', { name: /Bruno Prova/ })).toContainText('cambiati');
  await page.getByRole('button', { name: 'Felice Prova', exact: true }).click();
  await expect(detail).toContainText('Errore');
  await detail.getByRole('button', { name: 'Chiudi', exact: true }).click();

  await picker.selectOption(examGroupKey(dario.prova));
  await expect(page.getByRole('row', { name: /Dario Prova/ })).toContainText('Valida');
  const otherMd = await readFile(await download(page, llmName, testInfo.outputPath('archivio-omonimo.md')), 'utf8');
  expect(otherMd).toContain('CREATE TABLE riviste');
  expect(otherMd).not.toContain('CREATE TABLE libri');
  const otherCsv = await readFile(await download(page, csvName, testInfo.outputPath('archivio-omonimo.csv')), 'utf8');
  expect(otherCsv).toMatch(/"Dario Prova"[^\r\n]*"valida"/);
  expect(otherCsv).not.toContain('Bruno Prova');
  for (const [button, name] of [[docxName, 'classe'], ['Scarica il .docx di Dario Prova', 'dario']]) {
    const otherDoc = xml(await download(page, button, testInfo.outputPath(`archivio-omonimo-${name}.docx`)));
    expect(otherDoc).toContain('Dario Prova');
    expect(otherDoc).not.toContain('Bruno Prova');
    expect(otherDoc).not.toContain('CREATE TABLE');
  }
  await picker.selectOption(examGroupKey(draw.prova));
  await expect(page.getByRole('row', { name: /Elia Prova/ })).toContainText('estrazione confermata');

  await picker.selectOption(examGroupKey(ada.prova));
  await page.getByRole('button', { name: 'Ada Prova', exact: true }).click();
  await detail.getByRole('button', { name: 'Rimuovi', exact: true }).click();
  await expect(page.getByText('3 prove ricorrette')).toBeVisible();
  await expect(page.getByRole('row', { name: /Ada Prova/ })).toHaveCount(0);
  await expect(page.getByRole('row', { name: /Bruno Prova/ })).toContainText('Studente 2');
  await expect(page.getByRole('row', { name: /Bruno Prova/ })).toContainText('cambiati');
});

test('accetta il mondo per primo, annulla e rifiuta i carichi fuori limite', async ({ page }) => {
  await page.addInitScript(() => {
    window.Worker = class extends Worker {
      constructor(url: string | URL, options?: WorkerOptions) {
        super(url, options);
        if (!String(url).includes('/assets/worldSql.worker-') || document.documentElement.dataset.delayed) return;
        document.documentElement.dataset.delayed = 'true';
        this.postMessage = () => {};
        const terminate = this.terminate.bind(this);
        this.terminate = () => {
          document.documentElement.dataset.stopped = 'true';
          terminate();
        };
      }
    };
  });
  const ada = await proof(baseWorld, '1.f.0.n.f.60.1', 'Classe', 'Ada Prova', query);
  await page.goto('/#/docente/correggi');
  await worldInput(page).setInputFiles(fixture('mondo', baseWorld));
  await expect(page.locator('[data-delayed]')).toBeAttached();
  await page.getByRole('button', { name: 'Annulla caricamento', exact: true }).click();
  await expect(page.locator('[data-stopped]')).toBeAttached();
  await worldInput(page).setInputFiles(fixture('mondo', baseWorld));
  await expect(page.getByText(ada.prova.mondo.impronta, { exact: true })).toBeVisible();
  await proofs(page).setInputFiles(fixture('ada', ada));
  await expect(page.getByText('1 prova ricorretta')).toBeVisible();

  const large = Buffer.alloc(1_990_000, ' ');
  await proofs(page).setInputFiles(Array.from({ length: 9 }, (_, i) => ({
    name: `grande-${i}.json`, mimeType: 'application/json', buffer: large,
  })));
  await expect(page.getByRole('alert')).toContainText('16 MiB');
  await proofs(page).setInputFiles(Array.from({ length: 30 }, (_, i) => fixture(`duplicata-${i}`, ada)));
  await expect(page.getByRole('alert')).toContainText('30 file');
  await proofs(page).setInputFiles({ name: 'troppo-grande.json', mimeType: 'application/json', buffer: Buffer.alloc(2_000_001) });
  await expect(page.getByRole('alert')).toContainText('limite di 2 MB');
  await expect(page.getByRole('row', { name: /Ada Prova/ })).toBeVisible();
});
