/** Worker a richiesta singola per lettura, parsing, impronta e compressione, senza motore SQL. */
import { canonicalWorld, checkWorldSize, identifyWorld, parseWorldBytes, validateWorld, WorldError } from './format.ts';
import { decodeWorldSegment, encodeWorldSegment } from './gzip.ts';
import type { WorldRequest, WorldResponse } from './protocol.ts';

async function fileBytes(file: Blob): Promise<Uint8Array<ArrayBuffer>> {
  checkWorldSize(file.size, 'File mondo');
  try {
    return new Uint8Array(await file.arrayBuffer());
  } catch {
    throw new WorldError('File mondo', 'Lettura del file non riuscita.');
  }
}

async function processWorld(request: WorldRequest): Promise<WorldResponse> {
  if (request.type === 'encode') {
    const data = validateWorld(request.world.data);
    const canonical = canonicalWorld(data);
    const world = await identifyWorld(data, canonical);
    if (world.id !== request.world.id || world.impronta !== request.world.impronta) {
      throw new WorldError('Impronta', 'Il contenuto del mondo è cambiato dopo la lettura.');
    }
    return { type: 'segment', segment: await encodeWorldSegment(canonical) };
  }

  const bytes = request.type === 'decode' ? await decodeWorldSegment(request.segment) : await fileBytes(request.file);
  const data = parseWorldBytes(bytes);
  const canonical = canonicalWorld(data);
  if (request.type === 'decode' && (bytes.length !== canonical.length || bytes.some((byte, i) => byte !== canonical[i]))) {
    throw new WorldError('JSON canonico', 'La rappresentazione del mondo nel link deve coincidere con il JSON canonico.');
  }
  return { type: 'world', world: await identifyWorld(data, canonical) };
}

self.addEventListener('message', async (event: MessageEvent<WorldRequest>) => {
  let response: WorldResponse;
  try {
    response = await processWorld(event.data);
  } catch (error) {
    response = error instanceof WorldError
      ? { type: 'error', field: error.field, detail: error.detail }
      : { type: 'error', field: 'Mondo', detail: 'Elaborazione del mondo non riuscita.' };
  }
  self.postMessage(response);
}, { once: true });
