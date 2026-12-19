/** Prova firmata e non firmata: link del docente, file dello studente, firme e avvisi nella ricorrezione. */
import { readFile } from 'node:fs/promises';
import { examGroupKey } from '../src/verifica/selection.ts';
import { expect, test, type Page } from '@playwright/test';

const PASSWORD = 'password di classe';
test.use({ viewport: { width: 1280, height: 820 }, screen: { width: 1280, height: 820 } });

async function links(page: Page) {
  await page.goto('/#/docente/verifica');
  await page.getByLabel('Mondo', { exact: true }).selectOption('star-wars');
  await page.getByRole('button', { name: 'Aggiungi dal catalogo' }).click();
  const boxes = page.locator('.verifica-catalog input[type=checkbox]');
  await boxes.nth(0).check();
  await boxes.nth(1).check();
  const unsigned = await page.locator('#verifica-link').inputValue();
  // La firma si imposta solo per Safe Exam Browser; il link firmato resta in «Prova la verifica».
  await page.getByRole('button', { name: 'Safe Exam Browser' }).click();
  const field = page.getByRole('link', { name: 'Prova la verifica' });
  await page.getByLabel('Password di firma', { exact: true }).fill('corta');
  await expect(page.getByText('La password di firma deve avere almeno dieci caratteri.')).toBeVisible();
  await page.getByLabel('Password di firma', { exact: true }).fill(PASSWORD);
  await expect(field).toHaveAttribute('href', /~[A-Za-z0-9_-]{43}$/);
  const signed = (await field.getAttribute('href'))!;
  expect(unsigned).toMatch(/\/verifica\/1\.f\./);
  expect(signed).toMatch(/\/verifica\/2\.f\./);
  await page.getByLabel('Titolo', { exact: true }).fill('Seconda verifica');
  await expect(field).toHaveAttribute('href', /~[A-Za-z0-9_-]{43}\/Seconda%20verifica$/);
  return { unsigned, signed, second: (await field.getAttribute('href'))!, key: signed.split('~')[1] };
}

async function deliver(page: Page, link: string) {
  await page.goto(link);
  await page.getByRole('textbox', { name: 'Nome e cognome' }).fill('Anna Bianchi');
  await page.getByRole('button', { name: 'Comincia a schermo intero' }).click();
  await page.getByRole('textbox', { name: 'La tua risposta' }).fill('SELECT * FROM pianeti;');
  await page.getByRole('button', { name: 'Consegna', exact: true }).click();
  await page.getByRole('dialog', { name: 'Consegnare la prova?' }).getByRole('button', { name: 'Consegna', exact: true }).click();
  const pending = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Scarica il file della prova', exact: true }).click();
  const text = await readFile(await (await pending).path(), 'utf8');
  const storage = await page.evaluate(() => JSON.stringify({ ...localStorage }));
  return { text, file: JSON.parse(text), storage };
}

async function regrade(page: Page, files: unknown[], password: string) {
  await page.goto('/#/docente/correggi');
  await page.reload();
  if (password) await page.locator('#regrade-password').fill(password);
  await page.locator('input[type=file][multiple]').setInputFiles(files.map((data, i) => ({
    name: `${i}.json`, mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(data)),
  })));
}

const signatureCells = (page: Page) => page.locator('td.regrade-signature');

test('firma il file della prova e la controlla nella ricorrezione', async ({ page }) => {
  const { unsigned, signed, second, key } = await links(page);

  const good = await deliver(page, signed);
  expect(good.file).toMatchObject({ versione: 2, firma: { algoritmo: 'HMAC-SHA256' } });
  expect(good.file.prova.codice).toMatch(/^2\.f\./);
  expect(good.text).not.toContain(key);
  expect(good.storage).not.toContain(key);
  await expect(page.getByText('Il file è firmato: se viene modificato, il sito lo segnala al docente durante la correzione.')).toBeVisible();

  const plain = await deliver(page, unsigned);
  expect(plain.file).toMatchObject({ versione: 2, firma: null });
  await expect(page.getByText('Il file è firmato')).toHaveCount(0);

  const changed = structuredClone(good.file);
  changed.studente = 'Bruno Rossi';
  changed.esercizi[0].allaChiusura.query = 'SELECT 1;';
  await regrade(page, [good.file, changed], PASSWORD);
  await expect(signatureCells(page)).toHaveText(['Valida', 'File modificato']);

  await regrade(page, [good.file, changed], 'password sbagliata');
  await expect(signatureCells(page)).toHaveText(['File modificato', 'File modificato']);
  await expect(page.getByText('Nessuna firma risulta valida: ricontrolla la password di firma.')).toBeVisible();

  await regrade(page, [good.file], '');
  await expect(signatureCells(page)).toHaveText(['Da controllare']);

  const v1 = structuredClone(plain.file);
  v1.versione = 1;
  delete v1.firma;
  await regrade(page, [plain.file], PASSWORD);
  await expect(signatureCells(page)).toHaveText(['Senza firma']);
  await expect(signatureCells(page)).toHaveAttribute('data-warning', 'true');
  await regrade(page, [v1], '');
  await expect(signatureCells(page)).toHaveText(['Senza firma']);

  const other = await deliver(page, second);
  const secondStudent = structuredClone(other.file);
  secondStudent.studente = 'Clara Verdi';
  await regrade(page, [good.file, other.file, secondStudent], PASSWORD);
  const examPicker = page.getByLabel('Verifica da visualizzare');
  await expect(examPicker.locator('option')).toHaveCount(2);
  await expect(signatureCells(page)).toHaveText(['Valida']);
  await examPicker.selectOption(examGroupKey(other.file.prova));
  await expect(signatureCells(page)).toHaveText(['Valida', 'File modificato']);
  const pending = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Esporta CSV' }).click();
  const csv = await readFile(await (await pending).path(), 'utf8');
  expect(csv).toContain('"Clara Verdi"');
  expect(csv.trimEnd().split('\r\n')).toHaveLength(3);
});

test('segnala gli orari incoerenti senza impedire ricorrezione ed esportazione', async ({ page }) => {
  const { unsigned } = await links(page);
  const { file } = await deliver(page, unsigned);
  const shift = (iso: string, ms: number) => new Date(Date.parse(iso) - ms).toISOString();
  const copy = (name: string) => ({ ...structuredClone(file), studente: name });
  const day = copy('Carla Giorno');
  day.inizio = shift(day.inizio, 86_400_000);
  day.chiusura.at = shift(day.chiusura.at, 86_400_000);
  day.registro = day.registro.map((e: { at: string }) => ({ ...e, at: shift(e.at, 86_400_000) }));
  const long = copy('Dario Durata');
  long.scadenza = shift(long.inizio, -60_000);
  const before = copy('Elena Prima');
  before.chiusura.at = shift(before.inizio, 60_000);
  await regrade(page, [file, copy('Bruno Rossi'), day, long, before], '');
  await page.getByRole('button', { name: 'Carla Giorno', exact: true }).click();
  await expect(page.getByText(/Orari da controllare: inizio lontano dagli altri/)).toBeVisible();
  await page.getByRole('dialog', { name: 'Carla Giorno' }).getByRole('button', { name: 'Chiudi' }).click();
  await expect(page.getByRole('row', { name: /Dario Durata/ })).toContainText('durata oltre il tempo');
  await expect(page.getByRole('row', { name: /Elena Prima/ })).toContainText('orari in ordine impossibile');
  await expect(page.getByRole('row', { name: /Anna Bianchi/ })).not.toContainText('orari');
  const pending = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Esporta CSV' }).click();
  const csv = await readFile(await (await pending).path(), 'utf8');
  expect(csv.split('\r\n')[0]).toContain('"Firma";"Avvisi"');
  expect(csv).toContain('"inizio lontano dagli altri"');
  expect(csv).toContain('"durata oltre il tempo"');
});
