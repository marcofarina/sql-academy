/** Struttura e forma canonica del file del mondo del docente, versione 1. */
import { CHAPTERS, DIFFICULTIES, type Exercise } from '../../themes/contract.ts';
import { stableJson } from '../signature.ts';

export const WORLD_MAX_BYTES = 1024 * 1024;
export const WORLD_MAX_GZIP_BYTES = 256 * 1024;
export const WORLD_MAX_SEGMENT = 350_200;
export const WORLD_MAX_HASH = 352_000;

export interface WorldData {
  formato: 'sql-academy-mondo';
  versione: 1;
  titolo: string;
  descrizione: string;
  traccia: string;
  schema: string;
  dati: string;
  esercizi: Exercise[];
}

/** Mondo con struttura controllata. F08 deve ancora validare SQL ed esercizi. */
export interface ParsedWorld {
  data: WorldData;
  id: string;
  impronta: string;
}

/** Errore di lettura con una posizione nota e un messaggio privo di testo importato. */
export class WorldError extends Error {
  constructor(field: string, detail: string) {
    super(`${field} — ${detail}`);
    this.name = 'WorldError';
    this.field = field;
    this.detail = detail;
  }

  readonly field: string;
  readonly detail: string;
}

const WORLD_FIELDS = ['formato', 'versione', 'titolo', 'descrizione', 'traccia', 'schema', 'dati', 'esercizi'];
const EXERCISE_FIELDS = ['id', 'chapter', 'difficulty', 'keywords', 'title', 'prompt', 'expectedQuery', 'hints', 'tables'];
const KNOWN_FIELDS = new Set([...WORLD_FIELDS, ...EXERCISE_FIELDS]);

/** Controlla profondità e chiavi duplicate prima che JSON.parse costruisca l’oggetto. */
function scanJson(source: string): void {
  const whitespace = /[ \t\r\n]*/y;
  // eslint-disable-next-line no-control-regex -- JSON ammette questi caratteri solo come escape.
  const string = /"(?:[^"\\\u0000-\u001f]|\\(?:["\\/bfnrt]|u[0-9a-fA-F]{4}))*"/y;
  const scalar = /(?:true|false|null|-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?)/y;
  let offset = 0;

  function take(pattern: RegExp): string | undefined {
    pattern.lastIndex = offset;
    const token = pattern.exec(source)?.[0];
    if (token !== undefined) offset = pattern.lastIndex;
    return token;
  }

  function requireToken(pattern: RegExp, path: string): string {
    const token = take(pattern);
    if (token === undefined) throw new WorldError(path, `JSON illeggibile al carattere ${offset + 1}.`);
    return token;
  }

  function value(depth: number, path: string): void {
    take(whitespace);
    if (depth > 4) throw new WorldError(path, 'Profondità del JSON superiore a 4.');
    const first = source[offset];
    if (first === '{' || first === '[') {
      collection(first, depth, path);
    } else {
      requireToken(first === '"' ? string : scalar, path);
    }
  }

  function collection(first: '{' | '[', depth: number, path: string): void {
    const object = first === '{';
    const end = object ? /}/y : /\]/y;
    const keys = new Set<string>();
    offset++;
    take(whitespace);
    if (take(end)) return;

    for (let index = 0; ; index++) {
      let child = `${path}[${index}]`;
      if (object) {
        const key: string = JSON.parse(requireToken(string, path));
        child = KNOWN_FIELDS.has(key) ? `${path}.${key}` : path;
        if (keys.has(key)) throw new WorldError(child, `Chiave duplicata al campo numero ${index + 1}.`);
        keys.add(key);
        take(whitespace);
        requireToken(/:/y, child);
      }
      value(depth + 1, child);
      take(whitespace);
      if (take(end)) return;
      requireToken(/,/y, path);
      take(whitespace);
    }
  }

  value(0, '$');
  take(whitespace);
  if (offset !== source.length) throw new WorldError('$', `JSON illeggibile al carattere ${offset + 1}.`);
}

function record(value: unknown, path: string, fields: string[]): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new WorldError(path, 'Serve un oggetto JSON.');
  }
  const input = value as Record<string, unknown>;
  const extra = Object.keys(input).findIndex(key => !fields.includes(key));
  if (extra !== -1) throw new WorldError(path, `Campo numero ${extra + 1} non ammesso. Campi previsti: ${fields.join(', ')}.`);
  for (const field of fields) {
    if (!Object.hasOwn(input, field)) throw new WorldError(`${path}.${field}`, 'Campo obbligatorio.');
  }
  return input;
}

function list(value: unknown, path: string, max: number, min = 0): unknown[] {
  if (!Array.isArray(value)) throw new WorldError(path, 'Serve una lista.');
  if (value.length < min || value.length > max) {
    throw new WorldError(path, `Servono da ${min} a ${max} elementi. Rilevati ${value.length}.`);
  }
  return value;
}

function stringValue(value: unknown, path: string, max: number, options?: { empty?: boolean; line?: boolean }): string {
  if (typeof value !== 'string') throw new WorldError(path, 'Serve una stringa.');
  if (value.length > max) throw new WorldError(path, `Lunghezza massima ${max} unità UTF-16. Rilevate ${value.length}.`);
  if (value.includes('\0') || /[\uD800-\uDFFF]/u.test(value)) throw new WorldError(path, 'NUL o surrogato Unicode isolato.');
  // eslint-disable-next-line no-control-regex -- Include i separatori di riga Unicode.
  if (options?.line && /[\r\n\u000b\u000c\u0085\u2028\u2029]/.test(value)) {
    throw new WorldError(path, 'Il titolo deve stare su una sola riga.');
  }
  if (!options?.empty && !value.trim()) throw new WorldError(path, 'Serve un testo con contenuto.');
  return value;
}

function choice<T extends string>(value: unknown, choices: readonly T[], path: string): T {
  const selected = choices.find(item => item === value);
  if (selected === undefined) throw new WorldError(path, `Valori ammessi: ${choices.join(', ')}.`);
  return selected;
}

/** Dice se un tag può comparire nel filtro per parola chiave della prova. */
export function selectableKeyword(value: string): boolean {
  return /^[A-Z0-9]+(?: [A-Z0-9]+)*$/.test(value) && value !== 'SELECT' && value !== 'FROM';
}

function taggedList(
  value: unknown, path: string, min: number, max: number, length: number,
  valid: (text: string) => boolean, invalid: string,
): string[] {
  const seen = new Set<string>();
  return list(value, path, max, min).map((item, index) => {
    const at = `${path}[${index}]`;
    const tag = stringValue(item, at, length);
    if (!valid(tag)) throw new WorldError(at, invalid);
    if (seen.has(tag)) throw new WorldError(at, 'Valore già presente nella lista.');
    seen.add(tag);
    return tag;
  });
}

function exercise(value: unknown, path: string, ids: Set<string>): Exercise {
  const input = record(value, path, EXERCISE_FIELDS);
  const id = input.id;
  if (typeof id !== 'string' || !/^ex-(?:00[1-9]|0[1-9]\d|100)$/.test(id)) {
    throw new WorldError(`${path}.id`, 'Serve un ID da ex-001 a ex-100.');
  }
  if (ids.has(id)) throw new WorldError(`${path}.id`, `L’ID ${id} compare più di una volta.`);
  ids.add(id);
  const at = `${path} (${id})`;
  return {
    id,
    chapter: choice(input.chapter, CHAPTERS, `${at}.chapter`),
    difficulty: choice(input.difficulty, DIFFICULTIES, `${at}.difficulty`),
    keywords: taggedList(input.keywords, `${at}.keywords`, 0, 20, 40,
      tag => tag === '||' || tag === 'SELECT' || tag === 'FROM' || selectableKeyword(tag),
      'Servono parole ASCII maiuscole separate da spazi singoli oppure l’operatore ||.'),
    title: stringValue(input.title, `${at}.title`, 80, { line: true }),
    prompt: stringValue(input.prompt, `${at}.prompt`, 2000),
    expectedQuery: stringValue(input.expectedQuery, `${at}.expectedQuery`, 10_000),
    hints: list(input.hints, `${at}.hints`, 10).map((hint, index) => stringValue(hint, `${at}.hints[${index}]`, 500)),
    tables: taggedList(input.tables, `${at}.tables`, 1, 15, 63,
      table => /^[A-Za-z_][A-Za-z0-9_]*$/.test(table) && !/^sqlite/i.test(table),
      'Serve un identificatore SQL ASCII. Il prefisso sqlite è riservato.'),
  };
}

/** Controlla i campi e ricostruisce il mondo con le sole proprietà previste. */
export function validateWorld(value: unknown): WorldData {
  const input = record(value, '$', WORLD_FIELDS);
  if (input.formato !== 'sql-academy-mondo') throw new WorldError('$.formato', 'Il formato previsto è sql-academy-mondo.');
  if (input.versione !== 1) throw new WorldError('$.versione', 'La versione supportata è 1.');
  const ids = new Set<string>();
  return {
    formato: 'sql-academy-mondo',
    versione: 1,
    titolo: stringValue(input.titolo, '$.titolo', 80, { line: true }),
    descrizione: stringValue(input.descrizione, '$.descrizione', 500),
    traccia: stringValue(input.traccia, '$.traccia', 20_000),
    schema: stringValue(input.schema, '$.schema', WORLD_MAX_BYTES),
    dati: stringValue(input.dati, '$.dati', WORLD_MAX_BYTES, { empty: true }),
    esercizi: list(input.esercizi, '$.esercizi', 100, 1).map((item, index) => exercise(item, `$.esercizi[${index}]`, ids)),
  };
}

/** Legge un JSON limitato, in UTF-8 rigoroso e senza BOM. */
export function parseWorldBytes(bytes: Uint8Array<ArrayBuffer>): WorldData {
  checkWorldSize(bytes.byteLength);
  let text: string;
  try {
    text = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(bytes);
  } catch {
    throw new WorldError('JSON', 'Il testo deve essere in UTF-8 valido.');
  }
  if (text.startsWith('\ufeff')) throw new WorldError('JSON', 'Il file deve essere senza BOM.');
  scanJson(text);
  return validateWorld(JSON.parse(text));
}

/** Controlla il limite del file, del flusso decompresso o del JSON canonico. */
export function checkWorldSize(size: number, field = 'JSON'): void {
  if (size > WORLD_MAX_BYTES) throw new WorldError(field, `Dimensione massima ${WORLD_MAX_BYTES} byte. Rilevati ${size}.`);
}

/** Serializza il mondo in UTF-8 canonico e controlla il limite della rappresentazione. */
export function canonicalWorld(data: WorldData): Uint8Array<ArrayBuffer> {
  const bytes = new TextEncoder().encode(stableJson(data));
  checkWorldSize(bytes.byteLength, 'JSON canonico');
  return bytes;
}

/** Calcola l’identità dai byte canonici verificati. */
export async function identifyWorld(data: WorldData, canonical: Uint8Array<ArrayBuffer>): Promise<ParsedWorld> {
  if (!globalThis.crypto?.subtle) throw new WorldError('Impronta', 'SHA-256 non disponibile in questo browser.');
  const hash = new Uint8Array(await globalThis.crypto.subtle.digest('SHA-256', canonical));
  const impronta = Array.from(hash, byte => byte.toString(16).padStart(2, '0')).join('');
  return { data, impronta, id: `docente-${impronta}` };
}
