/** Verifica le API e il worker reali in Chromium prima dell’integrazione con la pagina della prova. */
import { expect, test } from '@playwright/test';
import { gzipSync } from 'node:zlib';
import { createServer, type ViteDevServer } from 'vite';
import { stableJson } from '../src/verifica/signature.ts';
import { WORLD_MAX_BYTES } from '../src/verifica/mondo/format.ts';
import { sampleDigest, sampleHash, sampleWorld } from '../src/verifica/mondo/world.fixture.ts';

const modulePath = '/src/verifica/mondo/index.ts';
let vite: ViteDevServer;
let emptyPage: string;

test.beforeAll(async () => {
  vite = await createServer({
    configFile: false,
    optimizeDeps: { noDiscovery: true },
    server: { host: '127.0.0.1', port: 0, hmr: false },
  });
  await vite.listen();
  emptyPage = new URL('mondo-test.html', vite.resolvedUrls!.local[0]).href;
});

test.afterAll(async () => {
  await vite?.close();
});

test.beforeEach(async ({ page }) => {
  await page.route(emptyPage, route => route.fulfill({ contentType: 'text/html', body: '<!doctype html><title>Mondo</title>' }));
  await page.goto(emptyPage);
});

test('file, gzip di F01 e ricodifica collegano lo stesso mondo alla stessa prova', async ({ page }) => {
  const result = await page.evaluate(async ({ path, data, hash }) => {
    const { readWorldFile, readWorldLink, createWorldLink }: typeof import('../src/verifica/mondo/index.ts') = await import(path);
    const file = await readWorldFile(new File([JSON.stringify(data, null, 2)], 'mondo.json'));
    const link = await readWorldLink(hash);
    const encoded = await createWorldLink(file, link.config, { title: link.titolo, key: link.chiave! });
    const roundTrip = await readWorldLink(encoded);
    return { file, link, roundTrip };
  }, { path: modulePath, data: sampleWorld, hash: sampleHash });
  expect(result.file).toEqual({ data: sampleWorld, id: `docente-${sampleDigest}`, impronta: sampleDigest });
  expect(result.link.world).toEqual(result.file);
  expect(result.roundTrip).toEqual(result.link);
});

test('rifiuta corruzione, concatenazione e byte finali e distingue un altro mondo valido', async ({ page }) => {
  const canonical = stableJson(sampleWorld);
  const gzip = gzipSync(canonical);
  const alt = gzipSync(canonical, { level: 1 });
  const crc = Buffer.from(gzip);
  crc[crc.length - 8] ^= 1;
  const size = Buffer.from(gzip);
  size[size.length - 4] ^= 1;
  const asHash = (bytes: Buffer) => `#/verifica-docente/1/${bytes.toString('base64url')}/1.f.0.n.s.60.1`;
  const cases = [
    gzip.subarray(0, -1), crc, size, Buffer.concat([gzip, gzipSync('')]), Buffer.concat([gzip, Buffer.of(0)]),
    gzipSync(JSON.stringify(sampleWorld, null, 2)), gzipSync(Buffer.from([0xc3, 0x28])),
  ].map(asHash);
  const newWorld = asHash(gzipSync(stableJson({ ...sampleWorld, titolo: 'Altro archivio' })));
  const result = await page.evaluate(async ({ path, cases, alternative, newWorld }) => {
    const { readWorldLink }: typeof import('../src/verifica/mondo/index.ts') = await import(path);
    const errors = [];
    for (const hash of cases) {
      errors.push(await readWorldLink(hash).then(() => 'accettato', (error: Error) => error.message));
    }
    const same = await readWorldLink(alternative);
    const different = await readWorldLink(newWorld);
    return { errors, same: same.world.impronta, different: different.world.impronta };
  }, { path: modulePath, cases, alternative: asHash(alt), newWorld });
  expect(result.errors.slice(0, 5)).toEqual(Array(5).fill('gzip — Membro gzip illeggibile, incompleto o seguito da altri byte.'));
  expect(result.errors[5]).toContain('JSON canonico');
  expect(result.errors[6]).toContain('UTF-8');
  expect(result.same).toBe(sampleDigest);
  expect(result.different).not.toBe(sampleDigest);
});

test('controlla esattamente il limite nei file e durante l’espansione, poi riparte', async ({ page }) => {
  const padding = WORLD_MAX_BYTES - Buffer.byteLength(stableJson({ ...sampleWorld, dati: '' }));
  const exact = stableJson({ ...sampleWorld, dati: ' '.repeat(padding) });
  const over = stableJson({ ...sampleWorld, dati: ' '.repeat(padding + 1) });
  const segment = (text: string) => gzipSync(text).toString('base64url');
  const result = await page.evaluate(async ({ path, data, exactLink, overLink, max }) => {
    const { readWorldFile, readWorldLink }: typeof import('../src/verifica/mondo/index.ts') = await import(path);
    const hash = (segment: string) => `#/verifica-docente/1/${segment}/1.f.0.n.s.60.1`;
    const oversizedFile = await readWorldFile(new File(['x'.repeat(max + 1)], 'lungo.json'))
      .then(() => 'accettato', (error: Error) => error.message);
    const oversizedLink = await readWorldLink(hash(overLink)).then(() => 'accettato', (error: Error) => error.message);
    const exact = await readWorldLink(hash(exactLink));
    const retry = await readWorldFile(new File([JSON.stringify(data)], 'mondo.json'));
    return { oversizedFile, oversizedLink, exactSize: exact.world.data.dati.length, retry: retry.impronta };
  }, { path: modulePath, data: sampleWorld, exactLink: segment(exact), overLink: segment(over), max: WORLD_MAX_BYTES });
  expect(result.oversizedFile).toContain('File mondo');
  expect(result.oversizedLink).toContain('JSON decompresso');
  expect(result.exactSize).toBe(padding);
  expect(result.retry).toBe(sampleDigest);
});

test('annulla il worker durante l’avvio e riesce in una nuova lettura', async ({ page }) => {
  const result = await page.evaluate(async ({ path, hash }) => {
    const { readWorldLink }: typeof import('../src/verifica/mondo/index.ts') = await import(path);
    const before = new AbortController();
    before.abort();
    const alreadyAborted = await readWorldLink(hash, before.signal).catch((error: Error) => error.name);
    const during = new AbortController();
    const reading = readWorldLink(hash, during.signal).catch((error: Error) => error.name);
    during.abort();
    const stopped = await reading;
    const retry = await readWorldLink(hash);
    return { alreadyAborted, stopped, retry: retry.world.impronta };
  }, { path: modulePath, hash: sampleHash });
  expect(result).toEqual({ alreadyAborted: 'AbortError', stopped: 'AbortError', retry: sampleDigest });
});

test('il watchdog termina un worker che non risponde e permette di riprovare', async ({ page }) => {
  const workerUrl = '**/src/verifica/mondo/world.worker.ts*';
  await page.route(workerUrl, route => route.fulfill({ contentType: 'text/javascript', body: 'self.onmessage = () => {};' }));
  const outcome = await page.evaluate(async ({ path, hash }) => {
    const { readWorldLink }: typeof import('../src/verifica/mondo/index.ts') = await import(path);
    return readWorldLink(hash).then(() => 'accettato', (error: Error) => error.message);
  }, { path: modulePath, hash: sampleHash });
  expect(outcome).toContain('ha superato 5 secondi');
  await page.unroute(workerUrl);
  const retry = await page.evaluate(async ({ path, hash }) => {
    const { readWorldLink }: typeof import('../src/verifica/mondo/index.ts') = await import(path);
    return (await readWorldLink(hash)).world.impronta;
  }, { path: modulePath, hash: sampleHash });
  expect(retry).toBe(sampleDigest);
});
