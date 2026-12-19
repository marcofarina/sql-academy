/** Lettura del file di collaudo con la password di apertura usata per generarlo. */
import { createDecipheriv, createHmac, pbkdf2Sync, timingSafeEqual } from 'node:crypto';
import { gunzipSync } from 'node:zlib';

/** Verifica il contenitore SEB e legge il plist con OpenSSL e zlib. */
export function openSeb(file: Buffer, password: string) {
  const block = gunzipSync(file);
  if (!block.subarray(0, 6).equals(Buffer.from([112, 115, 119, 100, 3, 1]))) {
    throw new Error('Formato SEB inatteso');
  }
  const payload = block.subarray(4, -32);
  const mac = createHmac('sha256', pbkdf2Sync(password, payload.subarray(10, 18), 10_000, 32, 'sha1'))
    .update(payload).digest();
  if (!timingSafeEqual(mac, block.subarray(-32))) throw new Error('Autenticazione fallita');
  const key = pbkdf2Sync(password, payload.subarray(2, 10), 10_000, 32, 'sha1');
  const decipher = createDecipheriv('aes-256-cbc', key, payload.subarray(18, 34));
  return gunzipSync(Buffer.concat([decipher.update(payload.subarray(34)), decipher.final()])).toString('utf8');
}
