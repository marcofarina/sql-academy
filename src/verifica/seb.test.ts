/** Controlla il formato del file .seb con zlib e la crittografia OpenSSL di Node. */
import { createHash } from 'node:crypto';
import { openSeb } from '../../e2e/fixtures/openSeb.ts';
import { expect, test } from 'vitest';
import { isSeb, makeSebFile } from './seb.ts';

test('il file contiene un plist autenticato, accessibile con la sola password di apertura', async () => {
  const link = 'https://esempio.test/academy/?a=1&b=2#/star-wars/verifica/1.f.0.n.s.60.1';
  const password = 'apertura città';
  const quit = 'uscita diversa';
  const bytes = Buffer.from(await (await makeSebFile(link, password, quit)).arrayBuffer());
  const xml = openSeb(bytes, password);
  const quitHash = createHash('sha256').update(quit).digest('hex');
  expect(xml).toContain(`<key>startURL</key><string>${link.replace('&', '&amp;')}</string>`);
  expect(xml).toContain('<key>quitURL</key><string>https://esempio.test/academy/?uscita=seb</string>');
  expect(xml).toContain(`<key>allowQuit</key><true/><key>hashedQuitPassword</key><string>${quitHash}</string>`);
  expect(xml).toContain('<key>allowDownUploads</key><true/><key>allowDownloads</key><true/><key>allowUploads</key><false/>');
  expect(xml).not.toContain(password);
  expect(xml).not.toContain(quit);
  expect(() => openSeb(bytes, quit)).toThrow('Autenticazione fallita');

  const second = Buffer.from(await (await makeSebFile(link, password, '')).arrayBuffer());
  expect(openSeb(second, password)).toContain('<key>allowQuit</key><false/><key>hashedQuitPassword</key><string></string>');
  expect(Buffer.from(await (await makeSebFile(link, password, '')).arrayBuffer())).not.toEqual(second);
  await expect(makeSebFile(link, password, password)).rejects.toThrow();
});

test('riconosce il marcatore SEB con numero di versione', () => {
  expect(isSeb('Mozilla/5.0 SEB/3.7.2')).toBe(true);
  expect(isSeb('Mozilla/5.0 SEB/3.4 SEB/3.7.2')).toBe(true);
  expect(isSeb('Mozilla/5.0 FakeSEB/3.7.2')).toBe(false);
  expect(isSeb('Mozilla/5.0')).toBe(false);
});
