/** File prodotto nella prova, alterazioni e ricorrezione nel browser. */
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';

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
  const formula = structuredClone(original); formula.studente = '=1+1';
  formula.esercizi[0].allaChiusura.query = 'WITH RECURSIVE n(x) AS (VALUES(1) UNION ALL SELECT x+1 FROM n) SELECT sum(x) FROM n;';
  await page.goto('/#/docente/correggi');
  await page.locator('input[type=file]').setInputFiles([original, altered, formula].map((data, i) => ({ name: `${i}.json`, mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(data)) })));
  await expect(page.getByText('3 prove ricorrette')).toBeVisible({ timeout: 30000 });
  await expect(page.getByText('punti del file diversi dal ricalcolo').first()).toBeVisible();
  await page.getByRole('button', { name: '=1+1' }).click();
  await expect(page.getByText(/Tempo · 0 punti alla chiusura/)).toBeVisible();
  await page.getByRole('dialog', { name: '=1+1' }).getByRole('button', { name: 'Chiudi' }).click();
  const csvPending = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Esporta CSV' }).click();
  const csv = await readFile(await (await csvPending).path(), 'utf8');
  expect(csv).toContain("\"'=1+1\"");
  const other = structuredClone(original);
  other.prova.titolo = 'Altra prova';
  other.prova.impronta = createHash('sha256').update([other.prova.tema, other.prova.codice, other.prova.titolo].join('\n')).digest('hex').slice(0, 12);
  await page.locator('input[type=file]').setInputFiles([original, other].map((data, i) => ({ name: `rifiutato-${i}.json`, mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(data)) })));
  await expect(page.getByText('3 prove ricorrette')).toBeVisible();
  await expect(page.getByText('2 file non accettati')).toBeVisible();
  await expect(page.getByText(/stessa ora di inizio/)).toBeVisible();
  await expect(page.getByText(/altra prova/)).toBeVisible();
});
