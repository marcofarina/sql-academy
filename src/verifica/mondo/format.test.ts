/** Casi di confine del formato JSON dei mondi del docente e del codice della prova. */
import { describe, expect, it } from 'vitest';
import { decodeVerifica, encodeVerifica, type Verifica } from '../link.ts';
import { identifyExam, selectExamExercises } from '../selection.ts';
import { checkWorldExam, splitWorldHash, worldExamSuffix } from './examLink.ts';
import {
  canonicalWorld, identifyWorld, parseWorldBytes, selectableKeyword, validateWorld,
  WORLD_MAX_BYTES, WORLD_MAX_GZIP_BYTES, WORLD_MAX_HASH, WORLD_MAX_SEGMENT,
} from './format.ts';
import { checkWorldSegment, encodeWorldSegment } from './gzip.ts';
import { sampleDigest, sampleHash, sampleWorld } from './world.fixture.ts';

const encoder = new TextEncoder();
const parse = (input: unknown) => parseWorldBytes(encoder.encode(JSON.stringify(input)));
const parseText = (input: string) => parseWorldBytes(encoder.encode(input));
const validExercise = sampleWorld.esercizi[0];

describe('lettura del mondo', () => {
  it('coincide con il vettore F01 anche dopo il riordino delle chiavi e con escape equivalenti', async () => {
    const { formato, ...fields } = sampleWorld;
    const variant = JSON.stringify({ ...fields, formato }, null, 2).replace('È', '\\u00c8');
    const data = parseText(variant);
    const canonical = canonicalWorld(data);
    expect(data).toEqual(sampleWorld);
    expect(canonical.length).toBe(556);
    expect(await identifyWorld(data, canonical)).toMatchObject({ impronta: sampleDigest, id: `docente-${sampleDigest}` });
  });

  it('conserva stringhe e ordine delle liste e distingue modifiche significative', async () => {
    const first = { ...validExercise, hints: ['Perché', 'Perche\u0301'] };
    const a = parse({ ...sampleWorld, esercizi: [first] });
    const b = parse({ ...sampleWorld, esercizi: [{ ...first, hints: [...first.hints].reverse() }] });
    const c = parse({ ...sampleWorld, schema: sampleWorld.schema + '\r\n' });
    expect(a.esercizi[0].hints).toEqual(first.hints);
    expect(c.schema).toBe(sampleWorld.schema + '\r\n');
    const hashes = await Promise.all([a, b, c].map(world => identifyWorld(world, canonicalWorld(world))));
    expect(new Set(hashes.map(world => world.impronta)).size).toBe(3);
  });

  it.each([
    [{ ...sampleWorld, formato: 'sql-academy-verifica' }, 'formato'],
    [{ ...sampleWorld, versione: 2 }, 'versione'],
    [{ ...sampleWorld, titolo: ' ' }, 'titolo'],
    [{ ...sampleWorld, titolo: 'una\ndue' }, 'titolo'],
    [{ ...sampleWorld, descrizione: null }, 'descrizione'],
    [{ ...sampleWorld, traccia: 'abc\u0000' }, 'NUL'],
    [{ ...sampleWorld, schema: '\t' }, 'schema'],
    [{ ...sampleWorld, dati: 1 }, 'dati'],
    [{ ...sampleWorld, esercizi: [] }, 'esercizi'],
    [{ ...sampleWorld, traccia: undefined }, 'Campo obbligatorio'],
    [{ ...sampleWorld, er: {} }, 'Campo numero'],
    [null, 'oggetto JSON'],
    [[], 'oggetto JSON'],
  ])('rifiuta le forme di mondo fuori contratto %#', (input, message) => {
    expect(() => parse(input)).toThrow(message);
  });

  it.each([
    [{ id: 'ex-000' }, '.id'],
    [{ id: 'ex-101' }, '.id'],
    [{ chapter: 'query' }, '.chapter'],
    [{ difficulty: 'facilissimo' }, '.difficulty'],
    [{ title: 'prima\u2028seconda' }, '.title'],
    [{ prompt: '' }, '.prompt'],
    [{ expectedQuery: null }, '.expectedQuery'],
    [{ hints: 'testo' }, '.hints'],
    [{ hints: [123] }, '.hints[0]'],
    [{ keywords: ['LEFT  JOIN'] }, '.keywords[0]'],
    [{ keywords: ['ORDER_BY'] }, '.keywords[0]'],
    [{ keywords: ['JOIN', 'JOIN'] }, 'già presente'],
    [{ tables: [] }, '.tables'],
    [{ tables: ['sqlite_schema'] }, 'riservato'],
    [{ tables: ['cartelle', 'cartelle'] }, 'già presente'],
    [{ tables: ['cartelle.articoli'] }, 'identificatore SQL'],
    [{ tables: ['libri\n'] }, 'identificatore SQL'],
    [{ url: 'https://example.test' }, 'Campo numero'],
    [{ tables: undefined }, 'Campo obbligatorio'],
  ])('rifiuta un esercizio fuori contratto %#', (change, message) => {
    expect(() => parse({ ...sampleWorld, esercizi: [{ ...validExercise, ...change }] })).toThrow(message);
  });

  it('rifiuta ID ripetuti e conserva i salti', () => {
    expect(() => parse({ ...sampleWorld, esercizi: [validExercise, validExercise] })).toThrow('compare più di una volta');
    expect(parse({ ...sampleWorld, esercizi: [validExercise, { ...validExercise, id: 'ex-100' }] }).esercizi)
      .toHaveLength(2);
  });

  it('rifiuta JSON malformato, troppo profondo, con chiavi duplicate o Unicode invalido', () => {
    for (const text of ['{"a":}', '{}{}', '[1,]', '{"a":1,}', '{"a":01}', '{"a":"\\x"}']) {
      expect(() => parseText(text)).toThrow('JSON illeggibile');
    }
    expect(() => parseText('{"titolo":"a","\\u0074itolo":"b"}')).toThrow('Chiave duplicata');
    const duplicated = JSON.stringify(sampleWorld).replace('"hints":[]', '"hints":[],"hi\\u006ets":[]');
    expect(() => parseText(duplicated)).toThrow('esercizi[0].hints');
    expect(() => parseText('[[[[[0]]]]]')).toThrow('Profondità');
    expect(() => parseText('\ufeff' + JSON.stringify(sampleWorld))).toThrow('BOM');
    expect(() => parse({ ...sampleWorld, titolo: '\ud800' })).toThrow('surrogato');
    expect(() => parseWorldBytes(Uint8Array.of(0xc3, 0x28))).toThrow('UTF-8');
  });

  it('mantiene il testo letterale e respinge chiavi arbitrarie senza riportarle nel messaggio', () => {
    const title = '<img src="https://example.test/">';
    const trace = '[sito](https://example.test)\r\n**Una traccia**';
    expect(parse({ ...sampleWorld, titolo: title, traccia: trace })).toMatchObject({ titolo: title, traccia: trace });
    const injected = '{"__proto__":{"unsafe":true},"<script>":0}';
    expect(() => parseText(injected)).toThrow('Campo numero 1 non ammesso');
    expect(Object.hasOwn(Object.prototype, 'unsafe')).toBe(false);
  });

  it.each([
    ['titolo', 80], ['descrizione', 500], ['traccia', 20_000],
  ] as const)('controlla esattamente il limite UTF-16 di %s', (field, max) => {
    const value = '🎵'.repeat(max / 2);
    expect(parse({ ...sampleWorld, [field]: value })[field]).toBe(value);
    expect(() => parse({ ...sampleWorld, [field]: value + 'x' })).toThrow(String(max));
  });

  it.each([
    ['title', 80], ['prompt', 2000], ['expectedQuery', 10_000],
  ] as const)('controlla esattamente il limite di %s', (field, max) => {
    const value = 'x'.repeat(max);
    const world = (text: string) => ({ ...sampleWorld, esercizi: [{ ...validExercise, [field]: text }] });
    expect(parse(world(value)).esercizi[0][field]).toBe(value);
    expect(() => parse(world(value + 'x'))).toThrow(String(max));
  });

  it.each([
    ['hints', 10, 500], ['keywords', 20, 40], ['tables', 15, 63],
  ] as const)('controlla i limiti di elementi e caratteri di %s', (field, maxItems, maxLength) => {
    const items = Array.from({ length: maxItems }, (_, index) => String(index).padStart(maxLength, 'X'));
    const world = (values: string[]) => ({ ...sampleWorld, esercizi: [{ ...validExercise, [field]: values }] });
    expect(parse(world(items)).esercizi[0][field]).toEqual(items);
    expect(() => parse(world([...items, 'Y']))).toThrow(`a ${maxItems} elementi`);
    expect(() => parse(world([items[0] + 'X']))).toThrow(String(maxLength));
  });

  it('accetta cento esercizi e controlla i byte in ingresso e dopo la forma canonica', () => {
    const full = Array.from({ length: 100 }, (_, index) => ({
      ...validExercise, id: `ex-${String(index + 1).padStart(3, '0')}`,
    }));
    expect(parse({ ...sampleWorld, esercizi: full }).esercizi).toHaveLength(100);
    expect(() => parse({ ...sampleWorld, esercizi: [...full, validExercise] })).toThrow('100 elementi');
    const world = { ...sampleWorld, dati: ' '.repeat(WORLD_MAX_BYTES - JSON.stringify({ ...sampleWorld, dati: '' }).length - 1) };
    const bytes = canonicalWorld(world);
    expect(bytes.length).toBe(WORLD_MAX_BYTES);
    expect(parseWorldBytes(bytes)).toEqual(world);
    expect(() => parse({ ...world, dati: world.dati + ' ' })).toThrow('1048576');
    expect(() => canonicalWorld(validateWorld({ ...world, dati: world.dati + ' ' }))).toThrow('JSON canonico');
    expect(parse({ ...sampleWorld, dati: '' }).dati).toBe('');
  });
});

describe('segmenti della prova', () => {
  it('legge il vettore firmato di F01 e conserva l’identità della prova', async () => {
    const exam = splitWorldHash(sampleHash);
    expect(exam).toMatchObject({ codice: '2.f.0.n.f.60.1', titolo: 'Sala A' });
    expect(exam.chiave).toHaveLength(43);
    expect(await identifyExam(`docente-${sampleDigest}`, exam.codice, exam.titolo, crypto.subtle))
      .toMatchObject({ impronta: '3f297ea87bad' });
  });

  it('conserva ordine, disponibilità e identità per trenta esercizi fissi', async () => {
    const ids = Array.from({ length: 30 }, (_, index) => `ex-${String(100 - index).padStart(3, '0')}`);
    const catalog = ids.map(id => ({ ...validExercise, id })).reverse();
    const config: Verifica = { mode: 'f', ids, minutes: 240, hints: 't', feedback: 't', threshold: 100, resume: true };
    const hash = `#/verifica-docente/1/AA/${worldExamSuffix(config, catalog, '  A / B ')}`;
    const read = splitWorldHash(hash);
    expect(read).toMatchObject({ config, titolo: 'A / B' });
    const theme = `docente-${sampleDigest}`;
    expect(await identifyExam(theme, read.codice, read.titolo, crypto.subtle))
      .toEqual(await identifyExam(theme, encodeVerifica(config), 'A / B', crypto.subtle));
    expect(selectExamExercises(read.config, catalog, null).exercises.map(e => e.id)).toEqual(ids);
    expect(() => checkWorldExam(read.config, catalog.slice(1))).toThrow('assente');
    expect(() => worldExamSuffix({ ...config, ids: [...ids, 'ex-001'] }, catalog)).toThrow('illeggibili');
  });

  it('conserva l’estrazione con codice di 600 caratteri e rifiuta il carattere successivo', async () => {
    const keywords: string[] = [];
    const config: Verifica = {
      mode: 'e', counts: { facile: 1, medio: 0, difficile: 0 },
      scope: { type: 'parola-chiave', keywords },
      minutes: 0, hints: 'n', feedback: 's', threshold: 60,
    };
    const prefix = encodeVerifica(config);
    keywords.push(...Array.from({ length: 14 }, (_, i) => String(i).padStart(39, 'A')));
    const remaining = 600 - encodeVerifica(config).length - 1;
    keywords.push('B'.repeat(remaining));
    const catalog = parse({ ...sampleWorld, esercizi: [{ ...validExercise, keywords }] }).esercizi;
    const code = worldExamSuffix(config, catalog);
    expect(code.startsWith(prefix)).toBe(true);
    expect(decodeURIComponent(code)).toHaveLength(600);
    const read = splitWorldHash(`#/verifica-docente/1/AA/${code}`);
    const theme = `docente-${sampleDigest}`;
    expect(await identifyExam(theme, read.codice, read.titolo, crypto.subtle))
      .toEqual(await identifyExam(theme, encodeVerifica(config), undefined, crypto.subtle));
    expect(selectExamExercises(read.config, catalog, 42).exercises).toEqual(catalog);
    keywords[0] += 'C';
    expect(() => worldExamSuffix(config, catalog)).toThrow('illeggibili');
  });

  it('rifiuta richieste di estrazione insoddisfatte e restituisce i tag selezionabili senza perdita', () => {
    const config = decodeVerifica('1.e.0.n.s.60.1-0-0.kleft_join,group_by')!;
    const catalog = [{ ...validExercise, keywords: ['LEFT JOIN', 'GROUP BY', 'SELECT', 'FROM', '||'] }];
    expect(catalog[0].keywords.filter(selectableKeyword)).toEqual(['LEFT JOIN', 'GROUP BY']);
    expect(splitWorldHash(`#/verifica-docente/1/AA/${worldExamSuffix(config, catalog)}`).config).toEqual(config);
    expect(() => checkWorldExam(config, [validExercise])).toThrow('parola chiave');
    expect(() => checkWorldExam(decodeVerifica('1.e.0.n.s.60.2-0-0.c6')!, catalog)).toThrow('abbastanza');
  });

  it('controlla limiti e segmenti grezzi prima della decodifica', () => {
    const base = '#/verifica-docente/1/';
    const test = (suffix: string) => splitWorldHash(base + suffix);
    expect(() => splitWorldHash('x'.repeat(WORLD_MAX_HASH + 1))).toThrow('352000');
    expect(() => splitWorldHash('#/verifica-docente/2/AA/1.f.0.n.s.60.1')).toThrow('versione');
    expect(() => test('/1.f.0.n.s.60.1')).toThrow('eventuale titolo');
    expect(() => test('%41A/1.f.0.n.s.60.1')).toThrow('Base64url');
    expect(() => test(`AA/${'%31'.repeat(615)}`)).toThrow('1844');
    expect(() => test(`AA/1.f.0.n.s.60.1/${'%20'.repeat(241)}`)).toThrow('720');
    expect(() => test('AA/1.f.0.n.s.60.1/%ff')).toThrow('Titolo prova');
    expect(() => test('AA/%zz')).toThrow('Codifica illeggibile');
    expect(() => test('AA/2.f.0.n.s.60.1')).toThrow('chiave');
    const title = 'x'.repeat(79) + '🎵';
    expect(worldExamSuffix(decodeVerifica('1.f.0.n.s.60.1')!, [validExercise], title)).toBe('1.f.0.n.s.60.1/' + 'x'.repeat(79));
  });

  it('verifica alfabeto, bit finali e dimensione del gzip e del segmento', async () => {
    expect(() => checkWorldSegment('A'.repeat(WORLD_MAX_SEGMENT + 1))).toThrow('350200');
    expect(() => checkWorldSegment('A'.repeat(Math.ceil(WORLD_MAX_GZIP_BYTES * 4 / 3)))).not.toThrow();
    expect(() => checkWorldSegment('A'.repeat(Math.ceil((WORLD_MAX_GZIP_BYTES + 1) * 4 / 3)))).toThrow('262144');
    for (const invalid of ['A', 'AB', 'AAB', 'AA=', 'AA\n', 'AA+']) {
      expect(() => checkWorldSegment(invalid)).toThrow('Base64url');
    }
    const noise = new Uint8Array(300_000);
    for (let i = 0; i < noise.length; i += 60_000) crypto.getRandomValues(noise.subarray(i, i + 60_000));
    await expect(encodeWorldSegment(noise)).rejects.toThrow('262144');
  });
});
