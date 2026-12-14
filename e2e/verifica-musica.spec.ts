/** Un mondo riservato è disponibile dalla preparazione alla ricorrezione. */
import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';

test('prepara e ricorregge una verifica di Rivafrequenza', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 820 });
  await page.goto('/#/docente/verifica');
  await page.getByRole('combobox', { name: 'Tema', exact: true }).selectOption('musica');
  await page.getByRole('button', { name: 'Aggiungi dal catalogo' }).click();
  await page.getByLabel('Cerca', { exact: true }).fill('ex-001');
  await page.locator('.verifica-catalog input').first().check();
  const popupPromise = page.waitForEvent('popup');
  await page.getByRole('link', { name: 'Prova la verifica' }).click();
  const student = await popupPromise;
  await student.getByRole('textbox', { name: 'Nome e cognome' }).fill('Anna Bianchi');
  await student.getByRole('button', { name: 'Comincia a schermo intero' }).click();
  await student.getByRole('textbox', { name: 'La tua risposta' }).fill("SELECT nome, genere_principale FROM artisti WHERE paese = 'Italia';");
  await student.getByRole('button', { name: 'Consegna', exact: true }).click();
  await student.getByRole('dialog', { name: 'Consegnare la prova?' }).getByRole('button', { name: 'Consegna', exact: true }).click();
  const pending = student.waitForEvent('download');
  await student.getByRole('button', { name: 'Scarica il file della prova', exact: true }).click();
  const file = JSON.parse(await readFile(await (await pending).path(), 'utf8'));
  expect(file.prova.tema).toBe('musica');
  expect(file.esercizi[0].allaChiusura.query).toBe("SELECT nome, genere_principale FROM artisti WHERE paese = 'Italia';");
  await page.goto('/#/docente/correggi');
  await page.locator('input[type=file]').setInputFiles({ name: 'prova.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(file)) });
  await expect(page.getByText('1 prove ricorrette · 0 file non accettati')).toBeVisible({ timeout: 30000 });
  await expect(page.getByRole('row', { name: /Anna Bianchi/ })).toContainText('10 / 10');
});
