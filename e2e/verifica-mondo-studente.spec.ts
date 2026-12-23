/** Apertura e svolgimento di un mondo del docente sulla build, con SEB simulato. */
import { readFile } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';
import { expect, test, type Page } from '@playwright/test';
import { decifra, derivaChiavi } from '../src/zaino/cifra.ts';
import type { ContenutoZaino } from '../src/zaino/tipi.ts';
import { stableJson, verifyPayload } from '../src/verifica/signature.ts';
import { canonicalWorld, identifyWorld, type WorldData } from '../src/verifica/mondo/format.ts';
import { sampleDigest, sampleHash, sampleWorld } from '../src/verifica/mondo/world.fixture.ts';
import { splitWorldHash } from '../src/verifica/mondo/examLink.ts';

const LONG_HASH = '#/verifica-docente/1/' + 'A'.repeat(352_000);
const SEB = 'Mozilla/5.0 SEB/3.7.2';
const QUERY = 'SELECT titolo FROM libri;';
const PREFIX = 'sql-academy:verifica:';
const MARKUP = '<b data-probe>Archivio privato</b>';

test.use({ viewport: { width: 1280, height: 900 }, screen: { width: 1280, height: 900 } });

function hashFor(world: WorldData, code: string, level = 6) {
  return `#/verifica-docente/1/${gzipSync(canonicalWorld(world), { level }).toString('base64url')}/${code}`;
}

async function start(page: Page, name = 'Anna Bianchi') {
  await page.getByRole('textbox', { name: 'Nome e cognome' }).fill(name);
  await page.getByRole('button', { name: 'Comincia la prova' }).click();
  await expect(page.getByRole('textbox', { name: 'La tua risposta' })).toBeVisible();
}

async function confirm(page: Page, title: string, label: string) {
  await page.getByRole('button', { name: label, exact: true }).click();
  await page.getByRole('dialog', { name: title }).getByRole('button', { name: label, exact: true }).click();
}

async function download(page: Page, name = 'Scarica il file della prova') {
  const pending = page.waitForEvent('download');
  await page.getByRole('button', { name, exact: true }).click();
  const text = await readFile(await (await pending).path(), 'utf8');
  return { text, data: JSON.parse(text) };
}

async function archives(page: Page) {
  return page.evaluate(prefix => Object.fromEntries(
    Object.keys(localStorage).filter(key => key.startsWith(prefix)).map(key => [key, JSON.parse(localStorage[key])]),
  ), PREFIX);
}

test('il browser normale non avvia il worker, non legge tentativi e non ripropone il link', async ({ page }) => {
  await page.addInitScript(() => {
    window.Worker = class extends Worker {
      constructor(url: string | URL, options?: WorkerOptions) {
        document.documentElement.dataset.worker = String(url);
        super(url, options);
      }
    };
    const get = Storage.prototype.getItem;
    Storage.prototype.getItem = function (key) {
      if (key.startsWith('sql-academy:verifica:')) document.documentElement.dataset.examRead = key;
      return get.call(this, key);
    };
    localStorage.setItem('sql-academy:verifica:000000000000', '{}');
  });
  for (const hash of [sampleHash, '#/verifica-docente/1/%', LONG_HASH]) {
    await page.goto('/' + hash);
    await expect(page.getByText('Apri il file .seb della verifica con Safe Exam Browser.')).toBeVisible();
    await expect(page.getByText('Archivio', { exact: false })).toHaveCount(0);
    await expect(page.locator('[data-worker], [data-exam-read]')).toHaveCount(0);
    await expect(page.getByRole('link')).toHaveCount(0);
  }
  await page.goto('/#/zaino');
  await expect(page.getByRole('link', { name: 'Tutti i temi' })).toHaveAttribute('href', '#/');
  await page.goBack();
  await expect(page.getByText('Apri il file .seb della verifica con Safe Exam Browser.')).toBeVisible();
  expect(await page.evaluate(() => location.hash.length)).toBe(LONG_HASH.length);
});

test.describe('in SEB', () => {
  test.use({ userAgent: SEB });

  test('prova fissa firmata: consulta, ricarica, consegna senza rete e scarica il v3', async ({ page, context }) => {
    const violations: string[] = [];
    const traffic: string[] = [];
    page.on('console', message => {
      if (/content.security.policy/i.test(message.text())) violations.push(message.text());
    });
    context.on('request', request => traffic.push(`${request.url()} ${request.postData() ?? ''}`));
    const world: WorldData = {
      ...sampleWorld, titolo: MARKUP, traccia: `# Catalogo\n\n${MARKUP} e **una frase**.`,
      dati: `INSERT INTO libri VALUES (1, '${MARKUP}'), (2, 'Il bosco');`,
    };
    const signed = splitWorldHash(sampleHash);
    const suffix = `2.f.0.n.tr.60.1~${signed.chiave}/Sala%20A`;
    const hash = hashFor(world, suffix);
    const identity = await identifyWorld(world, canonicalWorld(world));
    await page.goto('/' + hash);
    await expect(page.getByText('Puoi consultare la traccia e il modello logico.', { exact: false })).toBeVisible();
    await start(page);
    const editor = page.getByRole('textbox', { name: 'La tua risposta' });
    await editor.fill('SELECT zeroblob(524289);');
    await page.getByRole('button', { name: 'Verifica', exact: true }).click();
    await expect(page.getByText(/Risultato oltre 524288 byte/)).toBeVisible();
    await expect(page.getByRole('button', { name: 'Schema ER' })).toHaveCount(0);
    await page.getByRole('button', { name: 'Traccia', exact: true }).click();
    const trace = page.getByRole('dialog', { name: 'Traccia', exact: true });
    await expect(trace).toContainText(MARKUP);
    await expect(trace.locator('strong')).toHaveText('una frase');
    await trace.getByRole('button', { name: 'Torna all’esercizio' }).click();
    await page.getByRole('button', { name: 'Modello logico', exact: true }).click();
    const logical = page.getByRole('dialog', { name: 'Modello logico' });
    await logical.getByRole('button', { name: 'Ingrandisci' }).click();
    await expect(page.locator('dialog[open]')).toBeVisible();
    await page.locator('dialog[open]').getByRole('button', { name: 'Chiudi', exact: true }).click();
    await logical.getByRole('button', { name: 'Torna all’esercizio' }).click();
    await editor.fill(QUERY);
    const saved = await archives(page);
    expect(Object.keys(saved)).toHaveLength(1);
    // Una diversa codifica gzip deve riaprire lo stesso tentativo.
    const reencoded = hashFor(world, suffix, 1);
    expect(reencoded).not.toBe(hash);
    await page.goto('/' + reencoded);
    await expect(editor).toHaveText(QUERY);
    await page.reload();
    await expect(editor).toHaveText(QUERY);
    await page.evaluate(() => navigator.serviceWorker.ready);
    const cache = await page.evaluate(async () => (await Promise.all((await caches.keys()).map(async name =>
      (await (await caches.open(name)).keys()).map(request => request.url),
    ))).flat());
    expect(cache.some(url => url.includes('/assets/worker-'))).toBe(true);
    await context.setOffline(true);
    await page.getByRole('button', { name: 'Verifica', exact: true }).click();
    await expect(page.getByText('Verificata. Risposta corretta.')).toBeVisible();
    await expect(page.getByRole('figure', { name: /Il tuo risultato/ })).toContainText(MARKUP);
    await expect(page.locator('[data-probe]')).toHaveCount(0);
    await confirm(page, 'Consegnare la prova?', 'Consegna');
    const { data, text } = await download(page);
    expect(data).toMatchObject({
      versione: 3, ambiente: { seb: true }, estrazione: null,
      prova: { tema: identity.id, impronta: Object.keys(saved)[0].slice(PREFIX.length),
        mondo: { impronta: identity.impronta, titolo: MARKUP } },
      punteggio: { allaChiusura: 10 },
    });
    expect(new URL(data.prova.indirizzo).hash).toBe(`#/${identity.id}/verifica/2.f.0.n.tr.60.1/Sala%20A`);
    const { firma, ...payload } = data;
    expect(await verifyPayload(payload, firma.valore, signed.chiave!, crypto.subtle)).toBe(true);
    const local = JSON.stringify(await archives(page));
    for (const privateValue of [splitWorldHash(hash).segment, signed.chiave!, world.schema, world.dati, world.traccia]) {
      expect(local).not.toContain(privateValue);
      expect(text).not.toContain(privateValue);
      expect(cache.join('\n')).not.toContain(privateValue);
      expect(traffic.join('\n')).not.toContain(privateValue);
    }
    expect(violations).toEqual([]);
  });

  test('estrazione: scadenza alla riapertura, sblocco, storico e rimozione in un’altra scheda', async ({ page, context }) => {
    const hash = hashFor(sampleWorld, '1.e.1.n.fr.60.1-0-0.c6');
    await page.clock.install();
    await page.goto('/' + hash);
    await page.evaluate(() => sessionStorage.setItem('sql-academy:zaino-temporaneo', '1'));
    await start(page);
    const editor = page.getByRole('textbox', { name: 'La tua risposta' });
    await editor.fill(QUERY);
    const before = Object.values(await archives(page))[0].tentativi[0];
    await page.goto('/#/zaino');
    await page.clock.fastForward(61_000);
    await page.goto('/' + hash);
    await expect(page.getByText(/^Tempo scaduto alle /)).toBeVisible();
    await confirm(page, 'Riprendere senza tempo?', 'Riprendi senza tempo');
    await expect(editor).toHaveText(QUERY);
    await editor.fill('SELECT id FROM libri;');
    await confirm(page, 'Consegnare la prova?', 'Consegna');
    const { data } = await download(page);
    expect(data).toMatchObject({ versione: 3, firma: null, estrazione: { seme: before.seme },
      prova: { mondo: { impronta: sampleDigest } }, chiusura: { motivo: 'scadenza' },
      punteggio: { allaChiusura: 10, finale: 0 } });
    expect(Date.parse(data.chiusura.at) - Date.parse(data.inizio)).toBe(60_000);

    await confirm(page, 'Cominciare una nuova prova?', 'Comincia una nuova prova');
    await start(page, 'Bruno Rossi');
    await confirm(page, 'Consegnare la prova?', 'Consegna');
    expect((await download(page, 'Scarica la prova di Anna Bianchi')).data.studente).toBe('Anna Bianchi');

    const other = await context.newPage();
    await other.goto('/#/zaino');
    await other.evaluate(prefix => {
      const key = Object.keys(localStorage).find(key => key.startsWith(prefix))!;
      localStorage.removeItem(key);
    }, PREFIX);
    await expect(page.getByText(/La prova è stata modificata in un’altra scheda/)).toBeVisible();
    await page.reload();
    await expect(page.getByRole('textbox', { name: 'Nome e cognome' })).toBeVisible();
  });

  test('zaino e classifica restano separati; reset e uscita cancellano i tentativi', async ({ context, page }) => {
    const headers = {
      'access-control-allow-origin': '*', 'access-control-expose-headers': 'ETag',
      'access-control-allow-methods': 'GET,PUT,OPTIONS', 'access-control-allow-headers': '*',
    };
    let remote: Buffer | null = null;
    let version = 0;
    const scores: string[] = [];
    await context.route('https://zaino.rainbowbits.cloud/**', async route => {
      if (route.request().method() === 'OPTIONS') return route.fulfill({ status: 204, headers });
      if (route.request().method() === 'PUT') {
        remote = route.request().postDataBuffer();
        version++;
      }
      return route.fulfill({ status: remote ? 200 : 404, headers: { ...headers, etag: `"${version}"` }, body: remote ?? '' });
    });
    await context.route('https://sql-classifica.rainbowbits.cloud/**', async route => {
      if (route.request().method() === 'OPTIONS') return route.fulfill({ status: 204, headers });
      if (route.request().method() === 'PUT') scores.push(route.request().postData()!);
      return route.fulfill({ headers, json: { entries: [], name: 'Lettore', total: 0 } });
    });
    await page.goto('/#/zaino');
    const backpack = await page.evaluate(() => window.__zaino!.crea());
    await page.goto('/#/classifica');
    await page.getByRole('button', { name: 'Partecipa' }).click();
    await expect.poll(() => scores.length).toBeGreaterThan(0);
    // Lo zaino salva 5 s dopo la modifica: i 5 s di attesa predefiniti non bastano su una macchina lenta.
    await expect.poll(() => page.evaluate(() => window.__zaino!.stato().inSospeso), { timeout: 15_000 }).toBe(false);
    const hash = hashFor(sampleWorld, '1.f.0.n.f.60.1');
    await page.goto('/' + hash);
    await start(page);
    await page.getByRole('textbox', { name: 'La tua risposta' }).fill(QUERY);
    await confirm(page, 'Consegnare la prova?', 'Consegna');
    await download(page);
    await page.evaluate(() => window.__zaino!.sincronizza());
    const { chiave } = await derivaChiavi(backpack);
    const contents = await decifra(new Uint8Array(remote!).buffer, chiave) as ContenutoZaino;
    expect(contents.sezioni['sql-academy'].dati).toMatchObject({ themes: {}, classifica: { gettone: expect.any(String) } });
    expect(JSON.stringify(contents)).not.toContain('docente-');
    expect(JSON.stringify(contents)).not.toContain(QUERY);
    for (const score of scores) {
      expect(score).not.toContain('docente-');
      expect(score).not.toContain(QUERY);
    }
    const progress = await page.evaluate(() => Object.keys(localStorage).filter(key => key.includes('docente-')));
    expect(progress).toEqual([]);

    page.on('dialog', dialog => dialog.accept());
    await page.goto('/#/star-wars/addestramento');
    await page.getByRole('button', { name: 'Azzera i progressi' }).click();
    expect(await archives(page)).toEqual({});
    await page.goto('/' + hash);
    await start(page);
    expect(Object.keys(await archives(page))).toHaveLength(1);
    await page.goto('/#/zaino');
    await page.getByRole('button', { name: 'Esci dallo zaino', exact: true }).click();
    await expect.poll(() => archives(page)).toEqual({});
  });

  test('anche una prova del sito senza schema ER lascia disponibili traccia e modello logico', async ({ context, page }) => {
    await context.route(/\/assets\/er-[^/]+\.js$/, route =>
      route.fulfill({ contentType: 'text/javascript', body: 'export default undefined;' }),
    );
    await page.goto('/#/star-wars/verifica/1.f.0.n.f.60.1');
    await expect(page.getByText('Puoi consultare la traccia e il modello logico.', { exact: false })).toBeVisible();
    await start(page);
    await expect(page.getByRole('button', { name: 'Schema ER' })).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Traccia', exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Modello logico', exact: true })).toBeVisible();
  });

  test('elimina i tentativi dopo 30 giorni e mantiene l’archivio in caso di collisione e di quota esaurita', async ({ page }) => {
    const hash = hashFor(sampleWorld, '1.f.0.n.f.60.1');
    await page.clock.install();
    await page.goto('/' + hash);
    await start(page);
    await confirm(page, 'Consegnare la prova?', 'Consegna');
    await confirm(page, 'Cominciare una nuova prova?', 'Comincia una nuova prova');
    await start(page, 'Bruno Rossi');
    const before = await archives(page);
    const latest = Object.values(before)[0].tentativi.at(-1);
    await page.goto('/#/zaino');
    await page.clock.setSystemTime(new Date(latest.ultimoSegno + 31 * 86400_000));
    await page.goto('/' + hash);
    await expect(page.getByRole('textbox', { name: 'Nome e cognome' })).toBeVisible();
    expect(await archives(page)).toEqual({});

    await page.evaluate(saved => {
      const [key, archive] = Object.entries(saved)[0];
      localStorage.setItem(key, JSON.stringify({ ...archive, tema: 'star-wars' }));
    }, before);
    const collision = await archives(page);
    await page.reload();
    await expect(page.getByText('Questa impronta è già usata da un’altra prova.')).toBeVisible();
    expect(await archives(page)).toEqual(collision);
    await page.evaluate(() => localStorage.clear());

    await page.addInitScript(prefix => {
      const write = Storage.prototype.setItem;
      Storage.prototype.setItem = function (key, value) {
        if (key.startsWith(prefix)) throw new DOMException('Quota di prova', 'QuotaExceededError');
        write.call(this, key, value);
      };
    }, PREFIX);
    await page.reload();
    await page.getByRole('textbox', { name: 'Nome e cognome' }).fill('Anna Bianchi');
    await page.getByRole('button', { name: 'Comincia la prova' }).click();
    await expect(page.getByText(/Il browser non ha salvato il tentativo/)).toBeVisible();
    expect(await archives(page)).toEqual({});
  });

  test('rifiuta link e SQL invalidi, poi libera la prova quando cambia l’hash', async ({ page }) => {
    await page.addInitScript(() => {
      window.Worker = class extends Worker {
        constructor(url: string | URL, options?: WorkerOptions) {
          super(url, options);
          const runtime = String(url).includes('/assets/worker-');
          const delayed = String(url).includes('/assets/worldSql.worker-') && location.hash.endsWith('/Lento');
          if (!runtime && !delayed) return;
          if (delayed) {
            this.postMessage = () => { document.documentElement.dataset.validationWaiting = 'true'; };
          }
          const terminate = this.terminate.bind(this);
          this.terminate = () => {
            if (delayed) document.documentElement.dataset.validationCancelled = 'true';
            else document.documentElement.dataset.examWorkerClosed = 'true';
            terminate();
          };
        }
      };
    });
    for (const hash of [
      LONG_HASH, sampleHash.replace('/2.f.', '%/2.f.'),
      hashFor({ ...sampleWorld, schema: 'CREATE VIEW libri AS SELECT 1' }, '1.f.0.n.f.60.1'),
      hashFor(sampleWorld, '1.f.0.n.f.60.2'),
      `#/verifica-docente/1/${gzipSync(stableJson({ ...sampleWorld, dati: ' '.repeat(1024 * 1024) })).toString('base64url')}/1.f.0.n.f.60.1`,
    ]) {
      await page.goto('/' + hash);
      await expect(page.getByRole('alert')).toContainText('Non è stato possibile aprire il mondo della verifica.');
      await expect(page.getByRole('textbox', { name: 'Nome e cognome' })).toHaveCount(0);
    }
    await page.goto('/' + hashFor(sampleWorld, '1.f.0.n.f.60.1/Lento'));
    await expect(page.locator('[data-validation-waiting]')).toBeAttached();
    await page.goto('/' + sampleHash);
    await expect(page.locator('[data-validation-cancelled]')).toBeAttached();
    await start(page);
    await page.goto('/' + hashFor({ ...sampleWorld, titolo: 'Secondo archivio' }, '1.f.0.n.f.60.1'));
    await expect(page.getByRole('heading', { name: 'Secondo archivio' })).toBeVisible();
    await expect(page.getByRole('textbox', { name: 'Nome e cognome' })).toBeVisible();
    await expect(page.locator('[data-exam-worker-closed]')).toBeAttached();
    await page.goBack();
    await expect(page.getByRole('textbox', { name: 'La tua risposta' })).toBeVisible();
  });
});
