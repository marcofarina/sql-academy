/** Percorsi dello studente sul sito costruito, con SQLite e schermo intero del browser. */
import { expect, test, type Page } from '@playwright/test';

const FIXED = '/#/star-wars/verifica/1.f.0.p.s.60.1.2/Prova%20fissa';
const DRAW = '/#/star-wars/verifica/1.e.1.n.f.60.2-0-0.c6/Prova%20estratta';
const QUERY = 'SELECT * FROM pianeti;';

test.use({ viewport: { width: 1280, height: 820 }, screen: { width: 1280, height: 820 } });

async function start(page: Page, link: string) {
  await page.goto(link);
  const button = page.getByRole('button', { name: 'Comincia a schermo intero' });
  await expect(button).toBeDisabled();
  await page.getByRole('textbox', { name: 'Nome e cognome' }).fill('Anna Bianchi');
  await button.click();
  await expect(page.getByRole('navigation', { name: 'Esercizi della prova' })).toBeVisible();
  expect(await page.evaluate(() => document.fullscreenElement === document.documentElement)).toBe(true);
}

async function savedAttempt(page: Page) {
  return page.evaluate(() => {
    const key = Object.keys(localStorage).find((name) => name.startsWith('sql-academy:verifica:'));
    return key ? JSON.parse(localStorage.getItem(key)!).tentativi[0] : null;
  });
}

test('prova fissa: risponde, verifica, consulta e riprende dopo un’uscita', async ({ page }) => {
  await start(page, FIXED);
  const editor = page.getByRole('textbox', { name: 'La tua risposta' });
  await editor.evaluate((element, query) => {
    const clipboardData = new DataTransfer();
    clipboardData.setData('text/plain', query);
    element.dispatchEvent(new ClipboardEvent('paste', { clipboardData, bubbles: true, cancelable: true }));
  }, QUERY);
  await expect(editor).toHaveText(QUERY);
  await page.getByRole('button', { name: 'Mostra il suggerimento' }).click();
  await expect(page.getByText('Non serve filtrare:', { exact: false })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Mostra il suggerimento' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Esegui', exact: true }).click();
  await expect(page.getByRole('table')).toBeVisible();
  await page.getByRole('button', { name: 'Verifica', exact: true }).click();
  await expect(page.getByText('Verificata. Risposta corretta.')).toBeVisible();
  await editor.fill('SELECT 1;');
  await expect(page.getByText('Hai modificato la risposta dopo la verifica.', { exact: false })).toBeVisible();

  for (const title of ['Traccia', 'Schema ER', 'Modello logico']) {
    await page.getByRole('button', { name: title, exact: true }).click();
    const panel = page.getByRole('dialog', { name: title, exact: true });
    await expect(panel).toBeVisible();
    if (title === 'Traccia') await expect(panel.getByRole('article')).toBeVisible();
    if (title === 'Schema ER') await expect(panel.getByText('Il diagramma descritto a parole')).toBeVisible();
    if (title === 'Modello logico') await expect(panel.getByRole('button', { name: 'Codice SQL' })).toBeVisible();
    await panel.getByRole('button', { name: 'Torna all’esercizio' }).click();
    await expect(page.getByRole('button', { name: title, exact: true })).toBeFocused();
  }
  await expect(page.getByRole('link')).toHaveCount(0);

  await page.evaluate(async () => {
    await document.exitFullscreen();
    window.dispatchEvent(new Event('blur'));
    window.dispatchEvent(new Event('blur'));
  });
  const cover = page.getByRole('alertdialog');
  await expect(cover).toBeVisible();
  await expect(cover.getByRole('button', { name: 'Torna alla prova' })).toBeFocused();
  await expect(editor).toHaveCount(0);
  await expect(page.getByText('Uscite: 1')).toBeVisible();
  await cover.getByRole('button', { name: 'Torna alla prova' }).click();
  await expect(editor).toHaveText('SELECT 1;');
  const attempt = await savedAttempt(page);
  expect(attempt.registro.filter((event: { tipo: string }) => event.tipo === 'uscita')).toHaveLength(1);
  expect(attempt.registro.find((event: { tipo: string }) => event.tipo === 'incolla')).toEqual({
    tipo: 'incolla', at: expect.any(Number), esercizio: 'ex-001', caratteri: QUERY.length,
  });
  expect(attempt.uscitaAperta).toBeNull();
  expect(attempt.risposte['ex-001']).toMatchObject({ query: 'SELECT 1;', verifiche: 1, suggerimenti: 1 });
});

test('prova estratta: ricarica sullo stesso esercizio e si chiude alla scadenza anche se coperta', async ({ page }) => {
  await page.clock.install();
  await start(page, DRAW);
  await expect(page.getByRole('button', { name: 'Verifica', exact: true })).toHaveCount(0);
  await expect(page.getByRole('region', { name: 'Aiuti' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Successivo' }).click();
  const exercise = page.getByRole('button', { name: /Esercizio 2/ });
  await expect(exercise).toHaveAttribute('aria-current', 'step');
  await page.getByRole('textbox', { name: 'La tua risposta' }).fill(QUERY);
  const before = await savedAttempt(page);

  await page.reload();
  await expect(page.getByRole('heading', { name: 'La pagina è stata ricaricata' })).toBeVisible();
  await page.getByRole('button', { name: 'Torna alla prova' }).click();
  await expect(exercise).toHaveAttribute('aria-current', 'step');
  await expect(page.getByRole('textbox', { name: 'La tua risposta' })).toHaveText(QUERY);
  const after = await savedAttempt(page);
  expect(after.esercizi).toEqual(before.esercizi);
  expect(after.seme).toBe(before.seme);
  expect(after.registro.filter((event: { tipo: string }) => event.tipo === 'ricarica')).toHaveLength(1);
  expect(after.risposte).toEqual(before.risposte);

  await page.evaluate(() => document.exitFullscreen());
  await expect(page.getByRole('alertdialog')).toBeVisible();
  await page.clock.fastForward(61_000);
  await expect(page.getByText('Tempo scaduto. La prova è chiusa.')).toBeVisible();
  const closed = await savedAttempt(page);
  expect(closed.stato).toBe('chiusa');
  expect(closed.chiusura.at - closed.inizio).toBe(60_000);
  expect(closed.chiusura.risposte[closed.esercizi[1]].query).toBe(QUERY);
});

test.describe('schermo piccolo', () => {
  test.use({ viewport: { width: 375, height: 760 }, screen: { width: 375, height: 760 } });

  test('mostra il link da portare sul computer', async ({ page }) => {
    await page.goto(FIXED);
    await expect(page.getByRole('heading', { name: 'Per eseguire questa prova è necessario un computer' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Comincia a schermo intero' })).toHaveCount(0);
    await expect(page.getByRole('textbox', { name: 'Link della verifica' })).toHaveValue(/Prova%20fissa$/);
    expect(await savedAttempt(page)).toBeNull();
  });
});
