/** Formato .seb per l’avvio di una prova e riconoscimento del client. */

export const SEB_NOTE = 'Il riconoscimento di Safe Exam Browser si può falsificare.';

/** Legge il marcatore documentato nello user agent. */
export function isSeb(userAgent: string) {
  return /(?:^|\s)SEB\/\d/.test(userAgent);
}

/** Compone l’indirizzo assoluto che il client intercetta per chiudersi. */
export function sebQuitUrl(location: Pick<Location, 'origin' | 'pathname'>) {
  return `${location.origin}${location.pathname}?uscita=seb`;
}

const encoder = new TextEncoder();

function plistValue(value: string | number | boolean) {
  if (typeof value === 'boolean') return value ? '<true/>' : '<false/>';
  if (typeof value === 'number') return `<integer>${value}</integer>`;
  return `<string>${value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')}</string>`;
}

async function gzip(parts: BlobPart[]) {
  const stream = new Blob(parts).stream().pipeThrough(new CompressionStream('gzip'));
  return new Response(stream).arrayBuffer();
}

/** Genera un .seb cifrato per avviare la prova senza cambiare la configurazione del client. */
export async function makeSebFile(link: string, password: string, quitPassword: string): Promise<Blob> {
  const start = new URL(link);
  if (!password.trim() || !['https:', 'http:'].includes(start.protocol) || (quitPassword && quitPassword.normalize('NFC') === password.normalize('NFC'))) {
    throw new Error('Configurazione SEB non valida.');
  }
  const quitHash = quitPassword
    ? Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', encoder.encode(quitPassword.normalize('NFC')))),
      (byte) => byte.toString(16).padStart(2, '0')).join('')
    : '';
  const settings = {
    startURL: start.href,
    sebConfigPurpose: 0,
    allowPreferencesWindow: false,
    allowQuit: quitHash !== '',
    hashedQuitPassword: quitHash,
    quitURL: sebQuitUrl(start),
    quitURLConfirm: true,
    quitURLRestart: false,
    allowDownUploads: true,
    allowDownloads: true,
    allowUploads: false,
    browserWindowWebView: 3,
    sendBrowserExamKey: false,
  };
  const xml = Object.entries(settings).map(([key, value]) => `<key>${key}</key>${plistValue(value)}`).join('');
  const compressed = await gzip([
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">',
    `<plist version="1.0"><dict>${xml}</dict></plist>`,
  ]);

  // Busta RNCryptor v3. Il MAC copre sia l’intestazione sia il testo cifrato.
  const encryptionSalt = crypto.getRandomValues(new Uint8Array(8));
  const hmacSalt = crypto.getRandomValues(new Uint8Array(8));
  const iv = crypto.getRandomValues(new Uint8Array(16));
  const passwordKey = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, ['deriveKey']);
  const [encryptionKey, hmacKey] = await Promise.all([
    crypto.subtle.deriveKey({ name: 'PBKDF2', salt: encryptionSalt, iterations: 10_000, hash: 'SHA-1' },
      passwordKey, { name: 'AES-CBC', length: 256 }, false, ['encrypt']),
    crypto.subtle.deriveKey({ name: 'PBKDF2', salt: hmacSalt, iterations: 10_000, hash: 'SHA-1' },
      passwordKey, { name: 'HMAC', hash: 'SHA-256', length: 256 }, false, ['sign']),
  ]);
  const encrypted = await crypto.subtle.encrypt({ name: 'AES-CBC', iv }, encryptionKey, compressed);
  const payload = await new Blob([new Uint8Array([3, 1]), encryptionSalt, hmacSalt, iv, encrypted]).arrayBuffer();
  const mac = await crypto.subtle.sign('HMAC', hmacKey, payload);
  return new Blob([await gzip(['pswd', payload, mac])], { type: 'application/octet-stream' });
}
