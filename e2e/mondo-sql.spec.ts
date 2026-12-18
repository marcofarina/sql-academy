/** Collaudo dei worker SQLite reali dopo la compilazione Vite, con la CSP del portale. */
import { expect, test } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import initSqlJs from 'sql.js';
import { build, preview, type PreviewServer } from 'vite';
import { cspPlugin } from '../scripts/cspPlugin.ts';
import { canonicalWorld, identifyWorld } from '../src/verifica/mondo/format.ts';
import { benchmarkWorld, sqlCases, worldWithQuery } from '../src/verifica/mondo/sqlValidation.fixture.ts';
import { validateSql } from '../src/verifica/mondo/validateSql.ts';
import { sampleDigest, sampleHash, sampleWorld } from '../src/verifica/mondo/world.fixture.ts';
import type { validationHarness } from './fixtures/mondo-sql.ts';

declare global {
  interface Window {
    validationHarness: typeof validationHarness;
  }
}

let output: string;
let server: PreviewServer;
let url: string;

test.beforeAll(async () => {
  output = await mkdtemp(join(tmpdir(), 'sql-academy-f08-'));
  const config = {
    configFile: false as const,
    base: './',
    worker: { format: 'es' as const },
    plugins: [cspPlugin()],
    build: { outDir: output, rollupOptions: { input: 'e2e/fixtures/mondo-sql.html' } },
    logLevel: 'error' as const,
  };
  await build(config);
  server = await preview({ ...config, preview: { host: '127.0.0.1', port: 0 } });
  url = new URL('e2e/fixtures/mondo-sql.html', server.resolvedUrls!.local[0]).href;
});

test.afterAll(async () => {
  await server?.close();
  if (output) await rm(output, { recursive: true, force: true });
});

test('la build e Node concordano sui vettori e caricano solo risorse locali', async ({ context, page }) => {
  const SQL = await initSqlJs();
  const worlds = sqlCases.map(([, data]) => data);
  const expected = [];
  for (const data of worlds) expected.push(await validateSql(SQL, await identifyWorld(data, canonicalWorld(data))));
  const network: string[] = [];
  const consoleErrors: string[] = [];
  await context.route('**/*', route => {
    const req = route.request();
    network.push(`${req.method()} ${req.url()}`);
    return new URL(req.url()).origin === new URL(url).origin && req.method() === 'GET'
      ? route.continue()
      : route.abort();
  });
  page.on('console', message => { if (message.type() === 'error') consoleErrors.push(message.text()); });
  page.on('pageerror', error => consoleErrors.push(error.message));
  await page.goto(url);
  const results = await page.evaluate(async ({ worlds, hash }) => {
    const { readWorldFile, readWorldLink, validateWorldSql, themeFromWorld, engine } = window.validationHarness;
    const reports = [];
    for (const data of worlds) {
      reports.push(await validateWorldSql(await readWorldFile(new File([JSON.stringify(data)], 'mondo.json'))));
    }
    const { world } = await validateWorldSql((await readWorldLink(hash)).world);
    if (!world) throw new Error('Il vettore F01 deve passare nella build.');
    const theme = themeFromWorld(world);
    const db = await engine.open({ key: theme.manifest.id, script: await theme.loadDatabaseScript() });
    const data = (await db.run('SELECT titolo FROM libri ORDER BY id')).resultSets[0].rows;
    await db.close();
    return { reports, digest: world.impronta, reserved: theme.manifest.reserved, data };
  }, { worlds, hash: sampleHash });
  expect(results.reports).toEqual(expected);
  expect(results).toMatchObject({ digest: sampleDigest, reserved: true, data: [['Il mare'], ['Il bosco']] });
  expect(consoleErrors).toEqual([]);
  expect(network.every(request => request.startsWith(`GET ${new URL(url).origin}/`) &&
    /\.(?:html|js|wasm)$/.test(request))).toBe(true);
});

test('interrompe SQLite in esecuzione e conserva isolamento, annullamento e ripresa', async ({ page }) => {
  const busy = worldWithQuery('WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i+1 FROM n) SELECT sum(i) FROM n');
  await page.goto(url);
  const result = await page.evaluate(async ({ busy, sample }) => {
    const { readWorldFile, validateWorldSql, engine } = window.validationHarness;
    const parse = (data: typeof sample) => readWorldFile(new File([JSON.stringify(data)], 'mondo.json'));
    const normal = await parse(sample);
    const infinite = await parse(busy);
    const separate = await engine.open({ key: 'indipendente', script: 'CREATE TABLE stati(n); INSERT INTO stati VALUES (3);' });
    await separate.run('UPDATE stati SET n = 7');
    const readOrdinary = async () => (await separate.run('SELECT n FROM stati')).resultSets[0].rows[0][0];

    let queryStarted: () => void;
    function observeQuery() {
      return new Promise<void>(resolve => { queryStarted = resolve; });
    }
    // Osserva il worker compilato senza sostituire né terminare il suo codice.
    const NativeWorker = window.Worker;
    window.Worker = class extends NativeWorker {
      constructor(...params: ConstructorParameters<typeof Worker>) {
        super(...params);
        this.addEventListener('message', ({ data }) => {
          if (data.type === 'sql-start' && data.field === 'expectedQuery (ex-001)') queryStarted?.();
        });
      }
    };
    const errorOf = (error: Error) => ({ name: error.name, message: error.message });
    try {
      const firstQuery = observeQuery();
      const controller = new AbortController();
      const interrupted = validateWorldSql(infinite, controller.signal).catch(errorOf);
      await firstQuery;
      const concurrent = await validateWorldSql(normal).catch(errorOf);
      controller.abort();
      const cancellation = await interrupted;
      const retryAfterAbort = await validateWorldSql(normal);
      const duringRetry = await readOrdinary();

      const secondQuery = observeQuery();
      const timed = validateWorldSql(infinite).catch(errorOf);
      await secondQuery;
      const started = performance.now();
      const valueDuringBusyQuery = await readOrdinary();
      const timeout = await timed;
      const elapsed = performance.now() - started;
      const retryAfterTimeout = await validateWorldSql(normal);
      const final = await readOrdinary();
      await separate.close();
      return {
        cancellation, concurrent, timeout, elapsed, duringRetry, valueDuringBusyQuery, final,
        retried: [retryAfterAbort.world?.impronta, retryAfterTimeout.world?.impronta],
      };
    } finally {
      window.Worker = NativeWorker;
    }
  }, { busy, sample: sampleWorld });
  expect(result.cancellation).toMatchObject({ name: 'AbortError' });
  expect(result.concurrent).toMatchObject({ message: 'Mondo — È già in corso un controllo.' });
  expect(result.timeout).toMatchObject({ message: expect.stringMatching(/expectedQuery \(ex-001\).*5 secondi/) });
  expect(result.elapsed).toBeGreaterThanOrEqual(4800);
  expect(result.retried).toEqual([sampleDigest, sampleDigest]);
  expect([result.duringRetry, result.valueDuringBusyQuery, result.final]).toEqual([7, 7, 7]);
});

test('ripete i campioni F01 e misura il tempo e la reattività', async ({ browser, page }) => {
  test.setTimeout(60_000);
  await page.goto(url);
  const process = await browser.newBrowserCDPSession();
  const rss = async () => {
    const { processInfo } = await process.send('SystemInfo.getProcessInfo');
    const pids = processInfo.map(info => info.id).join(',');
    const lines = execFileSync('ps', ['-o', 'rss=', '-p', pids], { encoding: 'utf8' }).trim().split(/\s+/);
    return lines.reduce((sum, line) => sum + Number(line), 0);
  };
  const initialRss = await rss();
  let peakRss = initialRss;
  const sampleRss = setInterval(() => { void rss().then(value => { peakRss = Math.max(peakRss, value); }).catch(() => {}); }, 100);
  const samples = [
    ...[5, 10, 15].flatMap(tables => [1000, 10_000].map(rows => ({ tables, rows, wide: false }))),
    ...[1000, 1500].map(rows => ({ tables: 15, rows, wide: true })),
  ].map(spec => ({ ...spec, world: benchmarkWorld(spec.tables, spec.rows, spec.wide) }));
  const diverse = benchmarkWorld(5, 3000);
  let seed = 71;
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  diverse.dati = diverse.dati.replace(/codice\d+/g, () => Array.from({ length: 16 }, () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return alphabet[(seed >>> 16) % alphabet.length];
  }).join(''));
  samples.push({ tables: 5, rows: 3000, wide: false, world: diverse });
  const fixtures = samples.map(sample => ({
    ...sample, gzipBytes: gzipSync(canonicalWorld(sample.world)).byteLength,
  }));
  try {
    const measured = await page.evaluate(async samples => {
      const { readWorldFile, validateWorldSql } = window.validationHarness;
      const report = [];
      for (const { world, ...spec } of samples) {
        const input = new File([JSON.stringify(world)], 'mondo.json');
        const parsed = await readWorldFile(input);
        let last = performance.now();
        let gapMax = 0;
        const timer = setInterval(() => {
          const now = performance.now();
          gapMax = Math.max(gapMax, now - last);
          last = now;
        }, 10);
        const start = performance.now();
        try {
          const result = await validateWorldSql(parsed);
          report.push({
            ...spec, ms: Math.round(performance.now() - start), gapMax: Math.round(gapMax),
            bytes: input.size, problems: result.problems, warnings: result.warnings.length,
          });
        } finally {
          clearInterval(timer);
        }
      }
      return report;
    }, fixtures);
    console.log(JSON.stringify({
      measured: measured.map(({ problems, ...data }) => ({ ...data, problems: problems.length })),
      initialRssKiB: initialRss, peakRssKiB: peakRss,
    }));
    for (const sample of measured) {
      // F01 include WHERE che non filtrano quando 100 esercizi usano tabelle da meno di 101 righe.
      expect(sample.problems.filter(problem => !problem.includes('WHERE non esclude'))).toEqual([]);
      expect(sample.ms).toBeLessThan(15_000);
    }
  } finally {
    clearInterval(sampleRss);
    await process.detach();
  }
});

test('il watchdog complessivo resta attivo dopo l’ultima operazione SQL', async ({ page }) => {
  await page.clock.install();
  await page.goto(url);
  await page.evaluate(async sample => {
    const { readWorldFile, validateWorldSql } = window.validationHarness;
    const world = await readWorldFile(new File([JSON.stringify(sample)], 'mondo.json'));
    const NativeWorker = window.Worker;
    let comparing: () => void;
    const started = new Promise<void>(resolve => { comparing = resolve; });
    window.Worker = class extends NativeWorker {
      constructor(...params: ConstructorParameters<typeof Worker>) {
        super(...params);
        this.addEventListener('message', event => {
          if (event.data.type === 'stage' && event.data.field === 'Esercizi (confronto dei risultati)') comparing();
          if (event.data.type === 'result') event.stopImmediatePropagation();
        });
      }
    };
    const pending = validateWorldSql(world).then(() => '', (error: Error) => error.message);
    Object.assign(window, { pendingValidation: pending });
    await started;
    window.Worker = NativeWorker;
  }, sampleWorld);
  await page.clock.fastForward(15_001);
  const outcome = await page.evaluate(async sample => {
    const { readWorldFile, validateWorldSql } = window.validationHarness;
    const { pendingValidation } = window as Window & { pendingValidation?: Promise<string> };
    const error = await pendingValidation;
    const retried = await validateWorldSql(await readWorldFile(new File([JSON.stringify(sample)], 'mondo.json')));
    return { error, retry: retried.world?.impronta };
  }, sampleWorld);
  expect(outcome).toEqual({ error: expect.stringMatching(/confronto dei risultati.*15 secondi/), retry: sampleDigest });
});
