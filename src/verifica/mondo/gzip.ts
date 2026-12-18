/** Trasporto del mondo con un solo membro gzip in base64url canonico. */
import { WORLD_MAX_GZIP_BYTES, WORLD_MAX_SEGMENT, WorldError, checkWorldSize } from './format.ts';

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';

function checkGzipSize(size: number): void {
  if (size > WORLD_MAX_GZIP_BYTES) {
    throw new WorldError('gzip', `Dimensione massima ${WORLD_MAX_GZIP_BYTES} byte. Rilevati ${size}.`);
  }
}

/** Verifica la lunghezza, l’alfabeto e i bit di riempimento prima di chiamare atob. */
export function checkWorldSegment(segment: string): void {
  if (segment.length > WORLD_MAX_SEGMENT) {
    throw new WorldError('Segmento mondo', `Lunghezza massima ${WORLD_MAX_SEGMENT} caratteri. Rilevati ${segment.length}.`);
  }
  if (!segment || /[^A-Za-z0-9_-]/.test(segment)) throw new WorldError('Segmento mondo', 'Base64url illeggibile.');
  const remainder = segment.length % 4;
  const last = ALPHABET.indexOf(segment.at(-1)!);
  if (remainder === 1 || (remainder === 2 && (last & 15)) || (remainder === 3 && (last & 3))) {
    throw new WorldError('Segmento mondo', 'Base64url non canonico.');
  }
  checkGzipSize(Math.floor(segment.length * 3 / 4));
}

function gzipBytes(segment: string): Uint8Array<ArrayBuffer> {
  const binary = atob(segment.replaceAll('-', '+').replaceAll('_', '/'));
  return Uint8Array.from(binary, char => char.charCodeAt(0));
}

function base64Url(bytes: Uint8Array<ArrayBuffer>): string {
  let binary = '';
  for (let offset = 0; offset < bytes.length; offset += 4096) {
    binary += String.fromCharCode(...bytes.subarray(offset, offset + 4096));
  }
  return btoa(binary).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
}

function inputChunks(bytes: Uint8Array<ArrayBuffer>): ReadableStream<Uint8Array<ArrayBuffer>> {
  let offset = 0;
  return new ReadableStream({
    pull(controller) {
      // Un input piccolo limita anche l’output che il browser può produrre in un singolo passo.
      const chunk = bytes.subarray(offset, offset + 1024);
      offset += chunk.byteLength;
      if (chunk.byteLength) controller.enqueue(chunk);
      if (offset === bytes.byteLength) controller.close();
    },
  }, { highWaterMark: 0 });
}

async function transform(
  bytes: Uint8Array<ArrayBuffer>,
  codec: CompressionStream | DecompressionStream,
  checkSize: (size: number) => void,
): Promise<Uint8Array<ArrayBuffer>> {
  const reader = inputChunks(bytes).pipeThrough(codec).getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      checkSize(size);
      chunks.push(value);
    }
  } finally {
    await reader.cancel().catch(() => {});
    reader.releaseLock();
  }
  const output = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    output.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return output;
}

// Alcuni motori espongono l’API ma accettano flussi incompleti o byte dopo il primo membro.
async function supportsStrictGzip(): Promise<boolean> {
  if (typeof DecompressionStream !== 'function') return false;
  const sample = gzipBytes('H4sIAAAAAAAAA0sEAEO-t-gBAAAA'); // gzip di «a»
  const empty = gzipBytes('H4sIAAAAAAAAAwMAAAAAAAAAAAA');
  try {
    const result = await transform(sample, new DecompressionStream('gzip'), checkWorldSize);
    if (result.length !== 1 || result[0] !== 97) return false;
  } catch {
    return false;
  }
  const badCrc = sample.slice();
  badCrc[badCrc.length - 8] ^= 1;
  const badSize = sample.slice();
  badSize[badSize.length - 4] ^= 1;
  for (const invalid of [
    sample.subarray(0, -1), badCrc, badSize,
    Uint8Array.of(...sample, 0), Uint8Array.of(...sample, ...empty),
  ]) {
    try {
      await transform(invalid, new DecompressionStream('gzip'), checkWorldSize);
      return false;
    } catch {
      // Il rifiuto è il comportamento richiesto per ciascuno di questi flussi.
    }
  }
  return true;
}

/** Decomprime un segmento validato, applicando il limite prima di conservare ogni blocco. */
export async function decodeWorldSegment(segment: string): Promise<Uint8Array<ArrayBuffer>> {
  checkWorldSegment(segment);
  if (!await supportsStrictGzip()) {
    throw new WorldError('gzip', 'La decompressione gzip richiesta non è disponibile in questo browser.');
  }
  const bytes = gzipBytes(segment);
  checkGzipSize(bytes.byteLength);
  if (bytes.byteLength < 20) throw new WorldError('gzip', 'Membro gzip incompleto.');
  try {
    return await transform(bytes, new DecompressionStream('gzip'), size => checkWorldSize(size, 'JSON decompresso'));
  } catch (error) {
    if (error instanceof WorldError) throw error;
    throw new WorldError('gzip', 'Membro gzip illeggibile, incompleto o seguito da altri byte.');
  }
}

/** Comprime i byte canonici e restituisce il segmento da inserire nel link. */
export async function encodeWorldSegment(bytes: Uint8Array<ArrayBuffer>): Promise<string> {
  checkWorldSize(bytes.byteLength);
  let codec: CompressionStream;
  try {
    codec = new CompressionStream('gzip');
  } catch {
    throw new WorldError('gzip', 'La compressione gzip non è disponibile in questo browser.');
  }
  try {
    return base64Url(await transform(bytes, codec, checkGzipSize));
  } catch (error) {
    if (error instanceof WorldError) throw error;
    throw new WorldError('gzip', 'Compressione del mondo non riuscita.');
  }
}
