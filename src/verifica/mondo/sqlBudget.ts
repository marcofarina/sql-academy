/** Budget logici per i risultati del controllo e le letture interne del catalogo. */
import type { SqlValue } from '../../sql/engine.ts';
import { WorldError } from './format.ts';

const KIB = 1024;
const MAX_RESULT_BYTES = 512 * KIB;
const MAX_RESULT_CELLS = 10_000;
const MAX_TOTAL_BYTES = 16 * KIB * KIB;
const MAX_TOTAL_CELLS = 500_000;

/** Lunghezza UTF-8 senza allocare una seconda copia delle celle. */
function utf8Size(value: string) {
  let bytes = 0;
  for (const char of value) {
    const code = char.codePointAt(0)!;
    bytes += code < 0x80 ? 1 : code < 0x800 ? 2 : code < 0x10000 ? 3 : 4;
  }
  return bytes;
}

export interface Totals {
  bytes: number;
  cells: number;
}

/** Conta anche nomi, NULL e numeri. Il limite viene verificato prima di conservare ogni riga. */
export function resultBudget(field: string, catalog: boolean, previous?: Totals) {
  const maxBytes = catalog ? 4 * KIB * KIB : MAX_RESULT_BYTES;
  const maxCells = catalog ? 100_000 : MAX_RESULT_CELLS;
  const maxRows = catalog ? 10_000 : 1000;
  const total = { bytes: 0, cells: 0 };
  function addBytes(bytes: number) {
    total.bytes += bytes;
    if (total.bytes > maxBytes) throw new WorldError(field, `Risultato oltre ${maxBytes} byte.`);
    if (previous && previous.bytes + total.bytes > MAX_TOTAL_BYTES) {
      throw new WorldError(field, `Risultati attesi oltre ${MAX_TOTAL_BYTES} byte complessivi.`);
    }
  }
  return {
    total,
    columns(columns: string[]) {
      if (columns.length > 30) throw new WorldError(field, 'Risultato oltre 30 colonne.');
      for (const name of columns) addBytes(utf8Size(name));
    },
    beforeRow(height: number, width: number) {
      if (height > maxRows) throw new WorldError(field, `Risultato oltre ${maxRows} righe.`);
      total.cells = height * width;
      if (total.cells > maxCells) throw new WorldError(field, `Risultato oltre ${maxCells} celle.`);
      if (previous && previous.cells + total.cells > MAX_TOTAL_CELLS) {
        throw new WorldError(field, `Risultati attesi oltre ${MAX_TOTAL_CELLS} celle complessive.`);
      }
    },
    row(values: SqlValue[]) {
      for (const value of values) {
        addBytes(8 + (typeof value === 'string' ? utf8Size(value) : value instanceof Uint8Array ? value.byteLength : 0));
      }
    },
  };
}
