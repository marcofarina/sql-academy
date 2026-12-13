/** Il docente costruisce i due tipi di verifica e apre i link. */
import { expect, test } from '@playwright/test';

test('il docente prepara link fissi ed estratti e vede gli errori', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, screen: { width: 1280, height: 900 },
    permissions: ['clipboard-read', 'clipboard-write'] });
  const page = await context.newPage();
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  await page.goto('/#/docente/verifica');
  await page.getByRole('combobox', { name: 'Tema', exact: true }).selectOption('star-wars');
  await page.getByRole('button', { name: 'Aggiungi dal catalogo' }).click();
  await page.getByLabel('Cerca', { exact: true }).fill('ex-001');
  await page.locator('.verifica-catalog input').first().check();
  await page.getByRole('button', { name: 'Con tempo' }).click();
  await page.getByLabel('Minuti').fill('');
  await expect(page.getByRole('button', { name: 'Copia il link' })).toBeDisabled();
  await expect(page.getByText('NaN', { exact: true })).toHaveCount(0);
  await page.getByLabel('Minuti').fill('50');
  await page.getByLabel('Titolo, facoltativo').fill('Prova SQL');
  await page.getByRole('button', { name: 'Copia il link' }).click();
  const fixed = await page.evaluate(() => navigator.clipboard.readText());
  expect(fixed).toContain('/verifica/1.f.50.n.f.60.1/Prova%20SQL');
  const popupPromise = page.waitForEvent('popup');
  await page.getByRole('link', { name: 'Prova la verifica' }).click();
  const popup = await popupPromise;
  await expect(popup.getByRole('heading', { name: 'Prova SQL' })).toBeVisible();
  await expect(popup.getByText('1, nello stesso ordine per tutti')).toBeVisible();
  await popup.close();

  await page.getByRole('button', { name: 'Estratti per ogni studente' }).click();
  await page.getByRole('button', { name: 'Per parola chiave' }).click();
  await page.getByLabel('WHERE', { exact: true }).check();
  const facile = page.getByLabel(/Facili/);
  const difficult = page.getByLabel(/Difficili/);
  await difficult.fill('30');
  await expect(page.getByRole('button', { name: 'Copia il link' })).toBeDisabled();
  await expect(page.getByLabel('Indirizzo')).toHaveValue(/abbastanza esercizi/);
  await difficult.fill('0');
  await facile.fill('1');
  await page.getByRole('button', { name: 'Copia il link' }).click();
  const random = await page.evaluate(() => navigator.clipboard.readText());
  expect(random).toContain('/verifica/1.e.50.n.f.60.1-0-0.kwhere');
  const randomPopupPromise = page.waitForEvent('popup');
  await page.getByRole('link', { name: 'Prova la verifica' }).click();
  const randomPopup = await randomPopupPromise;
  await expect(randomPopup.getByText('1 per la tua prova (1 facile)')).toBeVisible();
  await randomPopup.goto('/#/star-wars/verifica/2.f.0.n.s.60.1');
  await expect(randomPopup.getByRole('alert')).toContainText('non è valido');
  await page.getByRole('button', { name: 'Scuro' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-schema', 'scuro');
  expect(errors).toEqual([]);
  await context.close();
});
