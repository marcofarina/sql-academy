/** Casi SQL condivisi tra i collaudi di Node e Chromium. */
import type { WorldData } from './format.ts';
import { sampleWorld } from './world.fixture.ts';

/** Variante del vettore F01 con una query e, facoltativamente, esercizi aggiuntivi. */
export function worldWithQuery(expectedQuery: string, keywords: string[] = []): WorldData {
  return { ...sampleWorld, esercizi: [{ ...sampleWorld.esercizi[0], expectedQuery, keywords }] };
}

export const compound: WorldData = {
  ...worldWithQuery(`WITH scelti (id, classe) AS (SELECT id, classe FROM Prestiti)
    SELECT l.titolo FROM scelti s JOIN Libri l ON s.id = l.id AND s.classe = l.classe ORDER BY l.titolo;`,
    ['WITH', 'JOIN', 'ORDER BY']),
  schema: `-- CREATE VIEW vietata in uno script, ammessa in un commento
    CREATE TABLE [Libri] (id INTEGER, classe VARCHAR(12), titolo TEXT UNIQUE,
      PRIMARY KEY (id, classe), CHECK (length(classe) > 0));
    CREATE TABLE "Prestiti" (id INTEGER, classe VARCHAR(12),
      CONSTRAINT "libro" FOREIGN KEY (id, classe) REFERENCES libri (ID, CLASSE));`,
  dati: `INSERT INTO Libri VALUES (1, 'A', 'Catalogo; l''inizio');
    INSERT INTO Prestiti VALUES (1, 'A')`,
};
compound.esercizi[0].tables = ['Libri', 'Prestiti'];

/** Matrice di tabelle e dati di F01, con la variante a risultati larghi e duplicati. */
export function benchmarkWorld(count: number, rows: number, wide = false): WorldData {
  const width = wide ? 29 : 5;
  const columns = Array.from({ length: width }, (_, index) => `c${index + 1}`);
  const tables = Array.from({ length: count }, (_, index) => `t${index + 1}`);
  const schema = tables.map(table => `CREATE TABLE ${table}(id INTEGER PRIMARY KEY,${columns.map(column => `${column} TEXT`).join(',')});`).join('\n');
  const data = tables.flatMap((table, i) => {
    const n = Math.floor(rows / count) + Number(i < rows % count);
    const tuples = Array.from({ length: n }, (_, j) =>
      `(${j + 1},${columns.map((_, k) => `'codice${(97 * (j + 1) + 23 * i + 101 * k) % 997}'`).join(',')})`);
    return Array.from({ length: Math.ceil(n / 100) }, (_, k) =>
      `INSERT INTO ${table} VALUES ${tuples.slice(k * 100, k * 100 + 100).join(',')};`);
  });
  const esercizi = Array.from({ length: 100 }, (_, i) => {
    const table = wide ? tables[0] : tables[i % count];
    return {
      ...sampleWorld.esercizi[0],
      id: `ex-${String(i + 1).padStart(3, '0')}`,
      tables: [table],
      expectedQuery: wide
        ? `SELECT ${columns.join(',')} FROM ${table} ORDER BY id LIMIT 90`
        : `SELECT c1, c2 FROM ${table} WHERE id <= ${i + 2}`,
      keywords: wide ? ['ORDER BY', 'LIMIT'] : ['WHERE'],
    };
  });
  return { ...sampleWorld, schema, dati: data.join('\n'), esercizi };
}

export const sqlCases: [string, WorldData, RegExp | null][] = [
  ['minimo F01', sampleWorld, null],
  ['CTE con FK composta e UNIQUE', compound, null],
  ['BOM separatore compatibile con SQLite', worldWithQuery('SELECT *\uFEFFFROM libri'), null],
  ['BOM prima di FROM e catalogo', worldWithQuery('SELECT *\uFEFFFROM sqlite_schema'), /expectedQuery/],
  ['commento non chiuso', worldWithQuery('SELECT id FROM libri /*'), /commento/i],
  ['letterali numerici SQLite con separatori', { ...sampleWorld, dati: "INSERT INTO libri VALUES (1_000, 'A');" }, null],
  ['CTE ricorsiva, funzioni finestra e data esplicita',
    worldWithQuery(`WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i+1 FROM n WHERE i < 3)
      SELECT i, ROW_NUMBER() OVER (ORDER BY i), date('2026-12-18', '+1 day') FROM n ORDER BY i`), null],
  ['nome di CTE uguale a una funzione', worldWithQuery('WITH random(i) AS (SELECT id FROM libri) SELECT i FROM random'), null],
  ['join raggruppato', worldWithQuery('SELECT a.id FROM (libri a JOIN libri b ON a.id = b.id)'), null],
  ['tabelle nelle espressioni IN', worldWithQuery('SELECT id FROM libri WHERE id IN (SELECT id FROM libri)'), null],
  ['vista', { ...sampleWorld, schema: sampleWorld.schema + '\nCREATE VIEW v AS SELECT * FROM libri;' }, /schema.*riga 2/],
  ['tabella AS SELECT', { ...sampleWorld, schema: 'CREATE TABLE libri AS SELECT 1' }, /schema/],
  ['colonna generata', { ...sampleWorld, schema: 'CREATE TABLE libri(id INTEGER, x INTEGER AS (id + 1))' }, /schema/],
  ['funzione casuale in CHECK', { ...sampleWorld, schema: 'CREATE TABLE libri(id INTEGER CHECK (random() > -1), titolo TEXT)' }, /random/],
  ['indice esplicito', { ...sampleWorld, schema: sampleWorld.schema + 'CREATE INDEX ix ON libri(id);' }, /schema/],
  ['DELETE nei dati', { ...sampleWorld, dati: sampleWorld.dati + 'DELETE FROM libri WHERE 0;' }, /dati/],
  ['espressione nei dati', { ...sampleWorld, dati: "INSERT INTO libri VALUES (1, 'a'||'b')" }, /dati/],
  ['DELETE senza effetti', worldWithQuery('WITH n(x) AS (SELECT 1) DELETE FROM libri WHERE 0 RETURNING id'), /expectedQuery/],
  ['istruzione aggiuntiva', worldWithQuery('SELECT id FROM libri; PRAGMA query_only = OFF'), /sola SELECT/],
  ['catalogo interno', worldWithQuery('SELECT * FROM main."sqlite_schema"'), /expectedQuery/],
  ['catalogo quotato come stringa', worldWithQuery("SELECT * FROM 'sqlite_schema'"), /expectedQuery/],
  ['catalogo nel lato destro di IN', worldWithQuery('SELECT 1 IN sqlite_master'), /expectedQuery/],
  ['PRAGMA tabellare', worldWithQuery("SELECT * FROM libri, pragma_table_info('libri')"), /Sorgente/],
  ['sorgente estranea in CTE inutilizzata', worldWithQuery("WITH x AS (SELECT * FROM sqlite_schema) SELECT id FROM libri"), /expectedQuery/],
  ['funzione casuale quotata', worldWithQuery('SELECT "random"() FROM libri'), /random/],
  ['orologio implicito', worldWithQuery('SELECT strftime(\'%Y\') FROM libri'), /data esplicita/],
  ['orologio via modificatore', worldWithQuery("SELECT datetime('2026-12-18', 'localtime') FROM libri"), /fuso/],
  ['orologio scritto come BLOB', worldWithQuery("SELECT date(x'6e6f77') FROM libri"), /BLOB/],
  ['fuso scritto come BLOB', worldWithQuery("SELECT date('2026-12-18', x'6c6f63616c74696d65') FROM libri"), /BLOB/],
  ['alias con grafia diversa in tables',
    { ...sampleWorld, esercizi: [{ ...sampleWorld.esercizi[0], tables: ['LIBRI'] }] }, /tables \(ex-001\)/],
  ['FK verso tabella assente, anche senza dati',
    { ...sampleWorld, schema: sampleWorld.schema + 'CREATE TABLE prestiti(id INTEGER REFERENCES assenti(id));', dati: '' }, /schema \(prestiti.*assenti/],
  ['FK verso colonna non univoca, anche senza dati',
    { ...sampleWorld, schema: sampleWorld.schema + 'CREATE TABLE prestiti(titolo TEXT REFERENCES libri(titolo));', dati: '' }, /schema \(prestiti.*UNIQUE/],
  ['FK sovrapposte',
    { ...sampleWorld, schema: sampleWorld.schema + 'CREATE TABLE prestiti(id INTEGER REFERENCES libri(id), FOREIGN KEY(id) REFERENCES libri(id));' }, /modello logico/],
  ['query vuota', worldWithQuery('SELECT id FROM libri WHERE 0'), /zero righe/],
  ['parola chiave assente', worldWithQuery('SELECT id FROM libri', ['ORDER BY']), /parole chiave assenti/],
  ['WHERE che non filtra', worldWithQuery('SELECT id FROM libri WHERE id > 0', ['WHERE']), /WHERE non esclude/],
  ['id fisso omesso', worldWithQuery('SELECT id FROM libri WHERE id = 1', ['WHERE']), /id che la consegna/],
  ['LIMIT ambiguo', worldWithQuery('SELECT titolo FROM libri LIMIT 1', ['LIMIT']), /pari merito/],
  ['operatore con caratteri di espressione regolare', worldWithQuery("SELECT id || '' FROM libri", ['||']), null],
  ['byte al limite', worldWithQuery('SELECT zeroblob(524279) AS x FROM libri LIMIT 1'), null],
  ['un byte oltre', worldWithQuery('SELECT zeroblob(524280) AS x FROM libri LIMIT 1'), /524288 byte/],
  ['celle al limite', worldWithQuery(`WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i+1 FROM n WHERE i < 1000)
    SELECT ${Array(10).fill('i').join(',')} FROM n`), null],
  ['celle oltre', worldWithQuery(`WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i+1 FROM n WHERE i < 1000)
    SELECT ${Array(11).fill('i').join(',')} FROM n`), /10000 celle/],
];

/** Risultati cumulativi esattamente sul limite o con un esercizio in più. */
export function aggregateWorld(kind: 'bytes' | 'cells', exceed: boolean): WorldData {
  const [, data] = sqlCases.find(([name]) => name === (kind === 'bytes' ? 'byte al limite' : 'celle al limite'))!;
  const count = (kind === 'bytes' ? 32 : 50) + Number(exceed);
  return {
    ...data,
    esercizi: Array.from({ length: count }, (_, index) => ({
      ...data.esercizi[0],
      id: `ex-${String(index + 1).padStart(3, '0')}`,
    })),
  };
}

sqlCases.push(
  ['byte complessivi al limite', aggregateWorld('bytes', false), null],
  ['byte complessivi oltre', aggregateWorld('bytes', true), /16777216 byte complessivi/],
  ['celle complessive al limite', aggregateWorld('cells', false), null],
  ['celle complessive oltre', aggregateWorld('cells', true), /500000 celle complessive/],
  ['sonda di ordinamento troppo larga', worldWithQuery(
    'SELECT CASE id WHEN 1 THEN zeroblob(1) ELSE zeroblob(524288) END AS x FROM libri ORDER BY 1-1 LIMIT 1',
  ), /524288 byte/],
);
