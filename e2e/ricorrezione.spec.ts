/** File prodotto nella prova, alterazioni e ricorrezione nel browser. */
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';

/** Testo di `word/document.xml` in un .docx scaricato. */
const documentXml = (path: string) => execFileSync('unzip', ['-p', path, 'word/document.xml'], { encoding: 'utf8' });

test.use({ viewport: { width: 1280, height: 820 }, screen: { width: 1280, height: 820 } });
test('ricorregge tre file e protegge il CSV', async ({ page }) => {
  await page.goto('/#/star-wars/verifica/1.f.0.p.s.60.1.2/Prova%20fissa');
  await page.getByRole('textbox', { name: 'Nome e cognome' }).fill('Anna Bianchi');
  await page.getByRole('button', { name: 'Comincia a schermo intero' }).click();
  await page.getByRole('textbox', { name: 'La tua risposta' }).fill('SELECT * FROM pianeti;');
  await page.getByRole('button', { name: 'Consegna', exact: true }).click();
  await page.getByRole('dialog', { name: 'Consegnare la prova?' }).getByRole('button', { name: 'Consegna', exact: true }).click();
  const pending = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Scarica il file della prova', exact: true }).click();
  const original = JSON.parse(await readFile(await (await pending).path(), 'utf8'));
  const altered = structuredClone(original); altered.studente = 'Bruno Rossi'; altered.punteggio.allaChiusura = 999;
  altered.esercizi[0].allaChiusura.query = 'SELECT * FROM pianeti LIMIT 5;';
  const formula = structuredClone(original); formula.studente = '=1+1';
  formula.esercizi[0].allaChiusura.query = 'WITH RECURSIVE n(x) AS (VALUES(1) UNION ALL SELECT x+1 FROM n) SELECT sum(x) FROM n;';
  await page.goto('/#/docente');
  await page.getByRole('link', { name: 'Correggi le prove', exact: true }).click();
  await page.locator('input[type=file]').setInputFiles([original, altered, formula].map((data, i) => ({ name: `${i}.json`, mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(data)) })));
  await expect(page.getByText('3 prove ricorrette')).toBeVisible({ timeout: 30000 });
  await expect(page.getByText('punti del file diversi dal ricalcolo').first()).toBeVisible();
  await page.getByRole('button', { name: '=1+1', exact: true }).click();
  const timedOut = page.getByRole('dialog', { name: '=1+1' });
  await expect(timedOut.getByText('Tempo', { exact: true })).toBeVisible();
  await expect(timedOut.getByRole('spinbutton', { name: 'Punti dell’esercizio 1' })).toHaveValue('0');
  await timedOut.getByRole('button', { name: 'Chiudi' }).click();

  // Punti parziali: motivo, modifica del docente, ripristino, tabella e CSV.
  await page.getByRole('button', { name: 'Bruno Rossi', exact: true }).click();
  const detail = page.getByRole('dialog', { name: 'Bruno Rossi' });
  await expect(detail.getByText(/^Colonne giuste \d+ su \d+/)).toBeVisible();
  const points = detail.getByRole('spinbutton', { name: 'Punti dell’esercizio 1' });
  const auto = Number(await points.inputValue());
  expect(auto).toBeGreaterThan(0);
  await points.fill(String(auto + 1));
  await expect(detail.getByText('Punti cambiati')).toBeVisible();
  await detail.getByRole('button', { name: `Ripristina ${auto}` }).click();
  await expect(points).toHaveValue(String(auto));
  await expect(detail.getByText('Punti cambiati')).toHaveCount(0);
  await detail.getByRole('button', { name: 'Diminuisci' }).first().click();
  await expect(points).toHaveValue(String(auto - 1));
  await detail.getByRole('button', { name: 'Chiudi' }).click();
  await expect(page.getByRole('row', { name: /Bruno Rossi/ }).getByText('cambiati')).toBeVisible();
  await expect(page.getByRole('row', { name: /Anna Bianchi/ }).getByText('cambiati')).toHaveCount(0);

  const csvPending = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Esporta CSV' }).click();
  const csv = await readFile(await (await csvPending).path(), 'utf8');
  expect(csv).toContain("\"'=1+1\"");
  expect(csv).toContain('"Punti cambiati dal docente"');
  expect(csv).toContain(`"1 (${auto} → ${auto - 1})"`);
  expect(csv).toContain('"Motivo Es. 1"');
  expect(csv).toMatch(/"Bruno Rossi"[^\r\n]*"Colonne giuste \d+ su \d+/);
  const docxPending = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Scarica il .docx di Anna Bianchi' }).click();
  const single = await docxPending;
  expect(single.suggestedFilename()).toBe('Prova fissa-Anna Bianchi.docx');
  const singleXml = documentXml(await single.path());
  expect(singleXml).toContain('Anna Bianchi');
  expect(singleXml).not.toContain('Bruno Rossi');
  const classPending = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Scarica .docx della classe' }).click();
  const all = await classPending;
  expect(all.suggestedFilename()).toBe('Prova fissa-classe.docx');
  const classXml = documentXml(await all.path());
  for (const name of ['Anna Bianchi', 'Bruno Rossi', '=1+1']) expect(classXml).toContain(name);
  const other = structuredClone(original);
  other.prova.titolo = 'Altra prova';
  other.prova.impronta = createHash('sha256').update([other.prova.tema, other.prova.codice, other.prova.titolo].join('\n')).digest('hex').slice(0, 12);
  await page.locator('input[type=file]').setInputFiles([original, other].map((data, i) => ({ name: `aggiunto-${i}.json`, mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(data)) })));
  await expect(page.getByText('3 prove ricorrette')).toBeVisible();
  await expect(page.getByText('1 file non accettato')).toBeVisible();
  await expect(page.getByText(/stessa ora di inizio/)).toBeVisible();
  await page.getByLabel('Verifica da visualizzare').selectOption(other.prova.impronta);
  await expect(page.getByRole('heading', { name: /Altra prova/ })).toBeVisible();
  await expect(page.getByText('1 prova ricorretta')).toBeVisible();

  await page.getByLabel('Verifica da visualizzare').selectOption(original.prova.impronta);
  const firstBack = page.waitForEvent('dialog');
  await page.evaluate(() => { history.back(); });
  const cancelled = await firstBack;
  expect(cancelled.type()).toBe('confirm');
  await cancelled.dismiss();
  await expect(page).toHaveURL(/#\/docente\/correggi$/);
  await expect(page.getByRole('row', { name: /Bruno Rossi/ }).getByText('cambiati')).toBeVisible();

  page.once('dialog', dialog => dialog.accept());
  await page.evaluate(() => { history.back(); });
  await expect(page).toHaveURL(/#\/docente$/);
  await page.getByRole('link', { name: 'Correggi le prove', exact: true }).click();
  await expect(page.getByText('Trascina qui i file della classe')).toBeVisible();
});
