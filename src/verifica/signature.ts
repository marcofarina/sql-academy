/** Chiave dalla password di controllo, firma HMAC e verifica del file della prova (formato 2). */

export const PASSWORD_MIN = 10;
export const ITERATIONS = 600_000;
export const SIGNATURE_ALGORITHM = 'HMAC-SHA256';
const SALT_PREFIX = 'sql-academy:verifica:firma:2';
const KEY_PATTERN = /^[A-Za-z0-9_-]{43}$/;

type Subtle<K extends keyof SubtleCrypto> = Pick<SubtleCrypto, 'importKey' | K>;
type ExamIdentity = { tema: string; codice: string; titolo: string };

/** Toglie gli spazi ai bordi e normalizza in NFC, come la pagina del docente e la ricorrezione. */
export function normalizePassword(password: string): string {
  return password.trim().normalize('NFC');
}

/** Dice se la password, normalizzata, ha almeno `PASSWORD_MIN` caratteri. */
export function passwordLongEnough(password: string): boolean {
  return [...normalizePassword(password)].length >= PASSWORD_MIN;
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
}

function decode(text: string): Uint8Array<ArrayBuffer> {
  const base64 = text.replaceAll('-', '+').replaceAll('_', '/');
  return Uint8Array.from(atob(base64), (char) => char.charCodeAt(0));
}

/** Dice se il testo è un valore a 256 bit (chiave o firma) in base64url canonico. */
export function isKey(text: string): boolean {
  if (!KEY_PATTERN.test(text)) return false;
  try {
    return toBase64Url(decode(text)) === text;
  } catch {
    return false;
  }
}

/** Ricava la chiave della prova dalla password del docente e dall’identità della prova. */
export async function deriveKey(password: string, exam: ExamIdentity, subtle: Subtle<'deriveBits'>): Promise<string> {
  const encoder = new TextEncoder();
  const material = await subtle.importKey('raw', encoder.encode(normalizePassword(password)), 'PBKDF2', false, ['deriveBits']);
  const salt = encoder.encode([SALT_PREFIX, exam.tema, exam.codice, exam.titolo].join('\n'));
  const bits = await subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: ITERATIONS }, material, 256);
  return toBase64Url(new Uint8Array(bits));
}

function serialize(value: unknown, depth: number): string {
  // Il file della prova contiene solo pochi livelli di oggetti e liste.
  if (depth > 32) throw new RangeError('Struttura del file troppo profonda.');
  if (Array.isArray(value)) return `[${value.map(item => serialize(item, depth + 1)).join(',')}]`;
  if (typeof value === 'object' && value !== null) {
    const record = value as Record<string, unknown>;
    return `{${Object.keys(record).sort().map((key) => `${JSON.stringify(key)}:${serialize(record[key], depth + 1)}`).join(',')}}`;
  }
  return JSON.stringify(value);
}

/** Serializza in JSON compatto con le chiavi di ogni oggetto in ordine. */
export function stableJson(value: unknown): string {
  return serialize(value, 0);
}

function hmacKey(key: string, subtle: Pick<SubtleCrypto, 'importKey'>) {
  return subtle.importKey('raw', decode(key), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
}

/** Firma il contenuto del file, senza il campo `firma`. */
export async function signPayload(payload: Record<string, unknown>, key: string, subtle: Subtle<'sign'>): Promise<string> {
  const signature = await subtle.sign('HMAC', await hmacKey(key, subtle), new TextEncoder().encode(stableJson(payload)));
  return toBase64Url(new Uint8Array(signature));
}

/** Confronta la firma con il contenuto, a tempo costante grazie a Web Crypto. */
export async function verifyPayload(payload: Record<string, unknown>, signature: string, key: string, subtle: Subtle<'verify'>): Promise<boolean> {
  if (!isKey(signature)) return false;
  let serialized: string;
  try {
    serialized = stableJson(payload);
  } catch (error) {
    if (error instanceof RangeError) return false;
    throw error;
  }
  return subtle.verify('HMAC', await hmacKey(key, subtle), decode(signature), new TextEncoder().encode(serialized));
}
