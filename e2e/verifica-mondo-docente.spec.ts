/** Caricamento, composizione e scaricamento di prove con un mondo del docente. */
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { gunzipSync } from 'node:zlib';
import { expect, test, type Page } from '@playwright/test';
import { openSeb } from './fixtures/openSeb.ts';
import { splitWorldHash } from '../src/verifica/mondo/examLink.ts';
import { canonicalWorld, identifyWorld, type WorldData } from '../src/verifica/mondo/format.ts';
import { benchmarkWorld } from '../src/verifica/mondo/sqlValidation.fixture.ts';
import { TEACHER_WORLD_PROMPT } from '../src/verifica/mondo/teacherWorldPrompt.ts';
import { deriveKey } from '../src/verifica/signature.ts';

const OPENING = 'apertura della prova';
const SIGNING = 'firma della prova';
const examplePath = 'public/mondi-docente/forni-di-vallechiara.json';
const example: WorldData = JSON.parse(await readFile(examplePath, 'utf8'));

test.use({ viewport: { width: 1280, height: 900 }, permissions: ['clipboard-read', 'clipboard-write'] });

const picker = (page: Page) => page.getByLabel('Mondo', { exact: true });
const fileInput = (page: Page) => page.getByLabel('Carica il file del mondo');
const downloadButton = (page: Page) => page.getByRole('button', { name: 'Scarica il file .seb' });
const signingField = (page: Page) => page.getByLabel('Password di firma', { exact: true });

function worldFile(data: WorldData) {
  return { name: 'mondo.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(data)) };
}

async function goToBuilder(page: Page) {
  await page.goto('/#/docente/verifica');
  await picker(page).selectOption({ label: 'Un mondo tuo' });
}

async function pickFirstExercise(page: Page) {
  await page.getByRole('button', { name: 'Aggiungi dal catalogo' }).click();
  await page.locator('.verifica-catalog input[type=checkbox]').first().check();
}

async function downloadSeb(page: Page) {
  await page.getByLabel('Password di apertura', { exact: true }).fill(OPENING);
  const pending = page.waitForEvent('download');
  await downloadButton(page).click();
  const download = await pending;
  expect(download.suggestedFilename()).toBe('verifica-sql-academy.seb');
  const xml = openSeb(await readFile(await download.path()), OPENING);
  const url = new URL(xml.match(/<key>startURL<\/key><string>([^<]+)<\/string>/)![1]);
  return { xml, url };
}

function unpack(url: URL) {
  const { segment, ...exam } = splitWorldHash(url.hash);
  return { ...exam, world: JSON.parse(gunzipSync(Buffer.from(segment, 'base64url')).toString('utf8')) };
}

test('copia il prompt, ricarica l’esempio e genera due configurazioni SEB', async ({ page }) => {
  await goToBuilder(page);
  await expect(page.getByRole('button', { name: 'Browser semplice' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Copia il prompt' }).click();
  await expect(page.getByText('Copiato negli appunti.')).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(TEACHER_WORLD_PROMPT);

  const pending = page.waitForEvent('download');
  await page.getByRole('link', { name: 'Scarica un esempio' }).click();
  const download = await pending;
  expect(download.suggestedFilename()).toBe('forni-di-vallechiara.json');
  await fileInput(page).setInputFiles(await download.path());
  await expect(page.getByText('Il mondo è pronto.')).toContainText(example.titolo);
  await expect(page.getByText(/Dimensione del mondo compresso.*262\.144 byte/)).toBeVisible();
  await expect(page.getByRole('button', { name: 'Schema ER' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Modello logico' }).click();
  await expect(page.getByRole('img', { name: `Modello logico del database ${example.titolo}` })).toBeVisible();
  await page.getByRole('button', { name: 'Chiusa' }).click();

  await pickFirstExercise(page);
  const fixed = unpack((await downloadSeb(page)).url);
  expect(fixed.world).toEqual(example);
  expect(fixed.config).toMatchObject({ mode: 'f', ids: ['ex-001'] });
  expect(fixed.chiave).toBeNull();

  await page.getByRole('button', { name: 'Casuali per ogni studente' }).click();
  await page.getByRole('button', { name: 'Per parola chiave' }).click();
  await page.getByLabel('WHERE', { exact: true }).check();
  await page.getByLabel('Facili', { exact: true }).fill('4');
  await expect(page.getByText(/Non ci sono abbastanza esercizi/)).toBeVisible();
  await expect(downloadButton(page)).toBeDisabled();
  await page.getByLabel('Facili', { exact: true }).fill('3');
  await expect(page.getByText(/Tutti riceveranno gli stessi esercizi facili/)).toBeVisible();
  await page.getByLabel('Titolo', { exact: true }).fill('Forni e città');
  await signingField(page).fill(SIGNING);
  const { xml, url } = await downloadSeb(page);
  const random = unpack(url);
  const world = await identifyWorld(example, canonicalWorld(example));
  expect(random.world).toEqual(example);
  expect(random.config).toMatchObject({
    mode: 'e', signed: true, counts: { facile: 3, medio: 0, difficile: 0 },
    scope: { type: 'parola-chiave', keywords: ['WHERE'] },
  });
  expect(random.titolo).toBe('Forni e città');
  expect(random.chiave).toBe(await deriveKey(SIGNING, { tema: world.id, codice: random.codice, titolo: random.titolo }, crypto.subtle));
  expect(xml).not.toContain(SIGNING);
  await expect(page.getByRole('link', { name: 'Prova la verifica' })).toHaveCount(0);
  await expect(page.locator('#verifica-link')).toHaveCount(0);
});

test('mostra errori e avvisi come testo e riusa il Markdown minimo nei riferimenti', async ({ page }) => {
  await goToBuilder(page);
  await fileInput(page).setInputFiles({ name: 'grande.json', mimeType: 'application/json', buffer: Buffer.alloc(1024 * 1024 + 1) });
  await expect(page.getByText(/Dimensione massima 1048576 byte/)).toBeVisible();
  const large = benchmarkWorld(5, 3000);
  large.dati = large.dati.replace(/codice\d+/g, (code, offset: number) =>
    createHash('sha256').update(`${code}-${offset}`).digest('base64url'));
  await fileInput(page).setInputFiles(worldFile(large));
  await expect(page.getByText(/gzip — Dimensione massima 262144 byte/)).toBeVisible();
  await expect(downloadButton(page)).toBeDisabled();
  const bad = structuredClone(example);
  const markup = '<b data-probe>Prova di testo</b>';
  bad.esercizi[0].expectedQuery = 'SELECT * FROM tabella_assente;';
  await fileInput(page).setInputFiles(worldFile(bad));
  await expect(page.getByRole('heading', { name: 'Esercizio ex-001' })).toBeVisible();
  bad.esercizi[0].expectedQuery = example.esercizi[0].expectedQuery;
  bad.schema = bad.schema.replace('grammi > 0', `grammi = '${markup}'`);
  await fileInput(page).setInputFiles(worldFile(bad));
  await expect(page.getByRole('heading', { name: 'Errori da correggere' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Tabella prodotti' })).toBeVisible();
  await expect(downloadButton(page)).toBeDisabled();
  await page.getByRole('button', { name: 'Copia i messaggi per l’agente' }).click();
  await expect(page.getByText('Copiato negli appunti.')).toBeVisible();
  const report = await page.evaluate(() => navigator.clipboard.readText());
  expect(report).toContain('Errori da correggere');
  expect(report).toContain(markup);

  const trace = structuredClone(example);
  trace.titolo = markup;
  trace.traccia = `# Titolo della traccia\n\n${markup}\n\n**Una frase** e [un riferimento](https://example.test/).`;
  trace.esercizi[0].keywords = [];
  await fileInput(page).setInputFiles(worldFile(trace));
  await expect(page.getByText('Il mondo è pronto.')).toContainText(markup);
  await expect(page.getByRole('heading', { name: 'Avvisi' })).toBeVisible();
  await pickFirstExercise(page);
  await expect(downloadButton(page)).toBeEnabled();
  await page.getByRole('button', { name: 'Traccia' }).click();
  const article = page.locator('.verifica-references article');
  await expect(article).toContainText(markup);
  await expect(article.locator('strong')).toHaveText('Una frase');
  await expect(article.getByRole('link')).toHaveCount(0);
  await expect(page.locator('[data-probe]')).toHaveCount(0);
});

test('annulla il controllo e scarta la firma e il download quando cambia il mondo', async ({ page }) => {
  await page.addInitScript(() => {
    const OriginalWorker = Worker;
    window.Worker = class extends OriginalWorker {
      constructor(url: string | URL, options?: WorkerOptions) {
        super(url, options);
        if (!String(url).includes('worldSql.worker') || document.documentElement.dataset.sqlDelayed) return;
        const post = this.postMessage.bind(this);
        this.postMessage = (data: unknown) => {
          document.documentElement.dataset.sqlDelayed = 'true';
          window.addEventListener('complete-test-sql', () => post(data), { once: true });
        };
        const terminate = this.terminate.bind(this);
        this.terminate = () => {
          document.documentElement.dataset.sqlTerminated = 'true';
          terminate();
        };
      }
    };
    const derive = SubtleCrypto.prototype.deriveBits;
    SubtleCrypto.prototype.deriveBits = async function (...args) {
      const result = await derive.apply(this, args);
      if (!document.documentElement.dataset.deriveDelayed) {
        document.documentElement.dataset.deriveDelayed = 'true';
        await new Promise<void>(resolve => window.addEventListener('complete-test-derive', () => resolve(), { once: true }));
      }
      return result;
    };
    const encrypt = SubtleCrypto.prototype.encrypt;
    SubtleCrypto.prototype.encrypt = async function (...args) {
      const result = await encrypt.apply(this, args);
      if (!document.documentElement.dataset.downloadDelayed) {
        document.documentElement.dataset.downloadDelayed = 'true';
        await new Promise<void>(resolve => window.addEventListener('complete-test-download', () => resolve(), { once: true }));
      }
      return result;
    };
    const click = HTMLAnchorElement.prototype.click;
    HTMLAnchorElement.prototype.click = function () {
      if (this.download.endsWith('.seb')) {
        document.documentElement.dataset.sebDownloads = String(Number(document.documentElement.dataset.sebDownloads ?? 0) + 1);
      }
      click.call(this);
    };
  });
  const html = page.locator('html');
  const complete = (name: string) => page.evaluate(event => window.dispatchEvent(new Event(event)), name);
  const second = { ...example, titolo: 'Secondo mondo di prova' };
  await goToBuilder(page);
  await fileInput(page).setInputFiles(worldFile(example));
  await expect(html).toHaveAttribute('data-sql-delayed', 'true');
  await expect(page.getByText('Controllo del mondo in corso…')).toBeVisible();
  await fileInput(page).setInputFiles(worldFile(second));
  await expect(html).toHaveAttribute('data-sql-terminated', 'true');
  await complete('complete-test-sql');
  await expect(page.getByText('Il mondo è pronto.')).toContainText(second.titolo);

  await pickFirstExercise(page);
  await signingField(page).fill(SIGNING);
  await expect(html).toHaveAttribute('data-derive-delayed', 'true');
  await fileInput(page).setInputFiles(worldFile(example));
  await complete('complete-test-derive');
  await expect(page.getByText('Il mondo è pronto.')).toContainText(example.titolo);
  await expect(downloadButton(page)).toBeDisabled();
  await expect(page.locator('.verifica-catalog')).toHaveCount(0);
  await pickFirstExercise(page);
  await expect(downloadButton(page)).toBeEnabled();

  await page.getByLabel('Password di apertura', { exact: true }).fill(OPENING);
  await downloadButton(page).click();
  await expect(html).toHaveAttribute('data-download-delayed', 'true');
  await picker(page).selectOption('star-wars');
  await expect(page.getByRole('button', { name: 'Browser semplice' })).toBeVisible();
  await picker(page).selectOption({ label: 'Un mondo tuo' });
  await complete('complete-test-download');
  await expect(downloadButton(page)).toBeDisabled();
  await expect(page.getByText('Il mondo è pronto.')).toHaveCount(0);
  await expect(signingField(page)).toHaveValue('');

  await fileInput(page).setInputFiles(worldFile(second));
  await expect(page.getByText('Il mondo è pronto.')).toContainText(second.titolo);
  await pickFirstExercise(page);
  expect(unpack((await downloadSeb(page)).url).world).toEqual(second);
  await expect(html).toHaveAttribute('data-seb-downloads', '1');
  await page.reload();
  await picker(page).selectOption({ label: 'Un mondo tuo' });
  await expect(downloadButton(page)).toBeDisabled();
  await expect(page.getByText('Il mondo è pronto.')).toHaveCount(0);
});

test('mantiene link e impostazioni SEB dei mondi del sito', async ({ page }) => {
  await page.goto('/#/docente/verifica');
  await picker(page).selectOption('star-wars');
  await pickFirstExercise(page);
  const link = page.locator('#verifica-link');
  await expect(link).toHaveValue(/#\/star-wars\/verifica\/1\.f\.0\.n\.f\.60\.1$/);
  const browserLink = await link.inputValue();
  await page.getByRole('button', { name: 'Safe Exam Browser' }).click();
  const { url, xml } = await downloadSeb(page);
  expect(url.href).toBe(browserLink);
  expect(xml).toContain('<key>allowQuit</key><false/><key>hashedQuitPassword</key><string></string>');
  expect(xml).toContain('<key>allowDownUploads</key><true/><key>allowDownloads</key><true/><key>allowUploads</key><false/>');
});
