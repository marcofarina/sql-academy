/** Controlla il formato del file .seb con zlib e la crittografia OpenSSL di Node. */
import { createDecipheriv, createHash, createHmac, pbkdf2Sync, timingSafeEqual } from 'node:crypto';
import { gunzipSync } from 'node:zlib';
import { expect, test } from 'vitest';
import { isSeb, makeSebFile } from './seb.ts';

function openSeb(file: Buffer, password: string) {
  const block = gunzipSync(file);
  expect(block.subarray(0, 6)).toEqual(Buffer.from([112, 115, 119, 100, 3, 1]));
  const payload = block.subarray(4, -32);
  const mac = createHmac('sha256', pbkdf2Sync(password, payload.subarray(10, 18), 10_000, 32, 'sha1'))
    .update(payload).digest();
  if (!timingSafeEqual(mac, block.subarray(-32))) throw new Error('Autenticazione fallita');
  const key = pbkdf2Sync(password, payload.subarray(2, 10), 10_000, 32, 'sha1');
  const decipher = createDecipheriv('aes-256-cbc', key, payload.subarray(18, 34));
  return gunzipSync(Buffer.concat([decipher.update(payload.subarray(34)), decipher.final()])).toString('utf8');
}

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
