/** Percorsi dello studente sul sito costruito, con SQLite e schermo intero del browser. */
import { readFile } from 'node:fs/promises';
import { expect, test, type Page } from '@playwright/test';

const FIXED = '/#/star-wars/verifica/1.f.0.p.s.60.1.2/Prova%20fissa';
const DRAW = '/#/star-wars/verifica/1.e.1.n.f.60.2-0-0.c6/Prova%20estratta';
const TIMED = FIXED.replace('1.f.0.p.s.', '1.f.1.p.sr.');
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

async function confirm(page: Page, title: string, label: string) {
  await page.getByRole('button', { name: label, exact: true }).click();
  await page.getByRole('dialog', { name: title }).getByRole('button', { name: label, exact: true }).click();
}

async function downloadFile(page: Page, buttonName = 'Scarica il file della prova') {
  const pending = page.waitForEvent('download');
  await page.getByRole('button', { name: buttonName, exact: true }).click();
  const download = await pending;
  const text = await readFile(await download.path(), 'utf8');
  expect(text).toContain('\n  "versione": 2,\n');
  return { file: JSON.parse(text), name: download.suggestedFilename() };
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
  await expect(page.getByText(/^Il risultato atteso/)).toHaveCount(0);
  await editor.fill('SELECT 1;');
  await expect(page.getByText('Hai modificato la risposta dopo la verifica.', { exact: false })).toBeVisible();
  const closeButton = page.getByRole('button', { name: 'Consegna', exact: true });
  await closeButton.click();
  const confirmation = page.getByRole('dialog', { name: 'Consegnare la prova?' });
  await expect(confirmation).toContainText('Esercizio 2 · senza risposta');
  await expect(confirmation).toContainText('Esercizio 1 · modificato dopo la verifica');
  await page.keyboard.press('Escape');
  await expect(closeButton).toBeFocused();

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
  await expect(page.getByText('1 uscita', { exact: true })).toBeVisible();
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
  await expect(page.getByText(/^Tempo scaduto alle /)).toBeVisible();
  const closed = await savedAttempt(page);
  expect(closed.stato).toBe('chiusa');
  expect(closed.chiusura.at - closed.inizio).toBe(60_000);
  expect(closed.chiusura.risposte[closed.esercizi[1]].query).toBe(QUERY);
});

test('chiude alla scadenza, riprende una volta, scarica il file e conserva i tentativi precedenti', async ({ page }) => {
  const violations: string[] = [];
  page.on('console', (message) => {
    if (/content.security.policy/i.test(message.text())) violations.push(message.text());
  });
  await page.clock.install();
  await start(page, TIMED);
  const editor = page.getByRole('textbox', { name: 'La tua risposta' });
  await editor.fill(QUERY);
  await page.getByRole('button', { name: 'Mostra il suggerimento' }).click();
  await page.clock.fastForward(61_000);
  const score = page.getByRole('region', { name: 'Punti', exact: true });
  await expect(score).toContainText('Alla chiusura 10 su 20');
  await expect.poll(() => page.evaluate(() => document.fullscreenElement === null)).toBe(true);
  await page.reload();
  await expect(score).toContainText('Alla chiusura 10 su 20');
  await page.getByText('Mostra la query', { exact: true }).click();
  await expect(page.getByText(QUERY, { exact: true })).toBeVisible();
  await confirm(page, 'Riprendere senza tempo?', 'Riprendi senza tempo');
  await expect(page.getByText(/Senza tempo · sbloccata alle/)).toBeVisible();
  await expect(page.getByRole('timer')).toHaveCount(0);
  await page.getByRole('button', { name: 'Successivo' }).click();
  await editor.fill('SELECT nome, clima FROM pianeti;');
  await confirm(page, 'Consegnare la prova?', 'Consegna');
  await expect(score).toContainText('Finale, dopo lo sblocco 20 su 20');
  await expect(page.getByRole('button', { name: 'Riprendi senza tempo' })).toHaveCount(0);

  const { file, name } = await downloadFile(page);
  expect(name).toMatch(/^verifica-star-wars-prova-fissa-anna-bianchi-[a-f0-9]{12}\.json$/);
  expect(file).toMatchObject({
    formato: 'sql-academy-verifica', versione: 2, firma: null,
    prova: { tema: 'star-wars', codice: '1.f.1.p.sr.60.1.2', titolo: 'Prova fissa',
      impronta: expect.stringMatching(/^[a-f0-9]{12}$/), indirizzo: page.url() },
    studente: 'Anna Bianchi', ambiente: { seb: false, userAgent: expect.any(String) }, estrazione: null,
    chiusura: { motivo: 'scadenza', at: file.scadenza }, sblocco: { at: expect.any(String) },
    chiusuraFinale: { motivo: 'consegna', at: expect.any(String) },
    punteggio: { allaChiusura: 10, finale: 20, massimo: 20, soglia: 60, puntiDelSei: 12 },
    esercizi: [
      { id: 'ex-001', difficolta: 'facile', premio: 10,
        allaChiusura: { query: QUERY, esito: 'corretto' }, finale: { query: QUERY, esito: 'corretto' },
        verifiche: 0, suggerimenti: 1 },
      { id: 'ex-002', difficolta: 'facile', premio: 10, allaChiusura: { query: '', esito: 'vuoto' },
        finale: { query: 'SELECT nome, clima FROM pianeti;', esito: 'corretto' }, verifiche: 0, suggerimenti: 0 },
    ],
  });
  expect(Date.parse(file.scadenza) - Date.parse(file.inizio)).toBe(60_000);
  expect(file.registro.map((event: { tipo: string }) => event.tipo))
    .toEqual(['inizio', 'aiuto', 'scadenza', 'sblocco', 'consegna', 'scaricamento']);

  await page.goto(TIMED);
  const repeated = await downloadFile(page);
  expect(repeated.file.registro.map((event: { tipo: string }) => event.tipo).slice(-2)).toEqual(['scaricamento', 'scaricamento']);
  await confirm(page, 'Cominciare una nuova prova?', 'Comincia una nuova prova');
  await page.getByRole('textbox', { name: 'Nome e cognome' }).fill('Bruno Rossi');
  await page.getByRole('button', { name: 'Comincia a schermo intero' }).click();
  await confirm(page, 'Consegnare la prova?', 'Consegna');
  const previous = await downloadFile(page, 'Scarica la prova di Anna Bianchi');
  expect(previous.file.punteggio).toEqual(file.punteggio);
  expect(previous.file.registro).toHaveLength(file.registro.length + 2);
  expect((await downloadFile(page)).file.studente).toBe('Bruno Rossi');
  expect(violations).toEqual([]);
});

test.describe('schermo piccolo', () => {
  test.use({ viewport: { width: 375, height: 760 }, screen: { width: 375, height: 760 } });

  test('mostra il link da portare sul computer', async ({ page }) => {
    await page.goto(FIXED);
    await expect(page.getByRole('heading', { name: 'Questa prova si fa al computer' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Comincia a schermo intero' })).toHaveCount(0);
    await expect(page.getByRole('textbox', { name: 'Link della verifica' })).toHaveValue(/Prova%20fissa$/);
    expect(await savedAttempt(page)).toBeNull();
  });
});

test.describe('finestra stretta su uno schermo desktop', () => {
  test.use({ viewport: { width: 375, height: 760 }, screen: { width: 1280, height: 820 }, userAgent: 'Mozilla/5.0 SEB/3.7.2' });

  test('impagina le due tabelle in verticale e mostra quella attesa anche dopo un errore SQL', async ({ page }) => {
    await page.goto('/#/docente/verifica');
    await page.getByRole('combobox', { name: 'Mondo', exact: true }).selectOption('star-wars');
    const choice = page.getByRole('button', { name: 'Con la tabella attesa' });
    await choice.click();
    const options = await page.getByRole('group', { name: 'Esito' }).boundingBox();
    expect(options!.x + options!.width).toBeLessThanOrEqual(375);
    await page.getByRole('button', { name: 'Aggiungi dal catalogo' }).click();
    await page.getByLabel('Cerca', { exact: true }).fill('ex-001');
    await page.locator('.verifica-catalog input').first().check();
    const link = page.getByRole('link', { name: 'Prova la verifica' });
    await expect(link).toHaveAttribute('href', /\.t\.60\.1/);
    await page.goto((await link.getAttribute('href'))!);
    await page.getByRole('textbox', { name: 'Nome e cognome' }).fill('Anna Bianchi');
    await page.getByRole('button', { name: 'Comincia la prova' }).click();

    const editor = page.getByRole('textbox', { name: 'La tua risposta' });
    await editor.fill('SELECT * FROM tabella_inesistente;');
    await page.getByRole('button', { name: 'Verifica', exact: true }).click();
    await expect(page.getByText('La verifica ha rilevato un errore SQL.', { exact: false })).toBeVisible();
    const result = page.locator('.exam-result');
    const expected = result.getByText(/^Il risultato atteso: \d+ righe?/);
    await expect(expected).toBeVisible();
    await editor.fill('SELECT * FROM pianeti LIMIT 1;');
    await page.getByRole('button', { name: 'Esegui', exact: true }).click();
    const actual = result.getByText('Il tuo risultato: 1 riga');
    await expect(actual).toBeVisible();
    const actualBox = (await actual.boundingBox())!;
    const expectedBox = (await expected.boundingBox())!;
    expect(expectedBox.y).toBeGreaterThan(actualBox.y + actualBox.height);
    expect(expectedBox.x).toBe(actualBox.x);
    expect(expectedBox.width).toBeGreaterThan(200);
  });
});

test.describe('verifica in modalità SEB', () => {
  test.use({ userAgent: 'Mozilla/5.0 SEB/3.7.2' });

  test('consegna e scarica il file senza richiedere lo schermo intero', async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(document, 'fullscreenEnabled', { value: false });
      document.documentElement.requestFullscreen = () => Promise.reject(new Error('Schermo intero indisponibile'));
    });
    await page.goto(FIXED);
    await page.getByRole('textbox', { name: 'Nome e cognome' }).fill('Anna Bianchi');
    await page.getByRole('button', { name: 'Comincia la prova' }).click();
    await page.getByRole('textbox', { name: 'La tua risposta' }).fill(QUERY);
    await page.evaluate(() => window.dispatchEvent(new Event('blur')));
    await page.reload();
    await expect(page.getByRole('textbox', { name: 'La tua risposta' })).toHaveText(QUERY);
    await confirm(page, 'Consegnare la prova?', 'Consegna');
    const quit = page.getByRole('link', { name: 'Chiudi Safe Exam Browser' });
    await expect(quit).toHaveCount(0);
    const { file } = await downloadFile(page);
    expect(file.ambiente).toMatchObject({ seb: true, nota: expect.stringContaining('falsificare') });
    expect(file.registro).toContainEqual(expect.objectContaining({ tipo: 'inizio', seb: true }));
    expect(file.registro.filter((event: { tipo: string }) => ['uscita', 'ricarica'].includes(event.tipo))).toHaveLength(0);
    await expect(quit).toHaveAttribute('href', 'http://127.0.0.1:4173/?uscita=seb');
  });
});
