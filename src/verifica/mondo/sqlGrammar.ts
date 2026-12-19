/** Grammatica v1 per dichiarazioni, dati e confini delle interrogazioni del docente. */
import { instructions, isName, sqlError, type Instruction, type Token } from './sqlTokens.ts';

const MAX_TABLES = 15;
const MAX_COLUMNS = 30;
export const MAX_ROWS = 10_000;

interface Column {
  name: string;
  type: string;
}
interface ForeignKeyDeclaration {
  from: string[];
  table: string;
  to: string[];
  offset: number;
}

export interface TableDeclaration {
  name: string;
  columns: Column[];
  instruction: Instruction;
  primary: string[];
  unique: string[][];
  foreign: ForeignKeyDeclaration[];
}

const TEMPORAL = /^(?:date|time|datetime|julianday|unixepoch|strftime|timediff)$/i;
const CLOCK = /^(?:current_date|current_time|current_timestamp)$/i;
const DYNAMIC_TIME = /^(?:now|localtime|utc|subsec|subsecond)(?:\0|$)/i;
const COLUMN_CONSTRAINT = /^(?:CONSTRAINT|PRIMARY|UNIQUE|NOT|NULL|CHECK|DEFAULT|REFERENCES|COLLATE|GENERATED|AS|FOREIGN)$/i;

class Cursor {
  index = 0;
  readonly tokens: Token[];
  readonly source: string;
  readonly field: string;

  constructor(tokens: Token[], source: string, field: string) {
    this.tokens = tokens;
    this.source = source;
    this.field = field;
  }

  get token() { return this.tokens[this.index]; }
  done() { return this.index === this.tokens.length; }

  at(text: string) {
    const token = this.token;
    return token?.kind === 'symbol' && token.value === text ||
      token?.kind === 'word' && token.value.toUpperCase() === text;
  }

  take(text: string) {
    if (!this.at(text)) return false;
    this.index++;
    return true;
  }

  need(text: string) {
    if (!this.take(text)) this.fail(`Atteso ${text}.`);
  }

  fail(detail: string, token = this.token): never {
    return sqlError(this.field, this.source, token?.start ?? this.tokens.at(-1)?.end ?? 0, detail);
  }

  name() {
    const token = this.token;
    if (!isName(token)) this.fail('Serve un identificatore SQL ammesso.');
    this.index++;
    return token;
  }

  literal() {
    const signed = this.take('+') || this.take('-');
    const kind = this.token?.kind;
    if (kind === 'number' || !signed && (kind === 'string' || kind === 'blob')) {
      this.index++;
    } else if (signed || !(this.take('NULL') || this.take('TRUE') || this.take('FALSE'))) {
      this.fail('Serve un valore letterale SQLite.');
    }
  }

  group() {
    this.need('(');
    const start = this.index;
    let depth = 1;
    while (!this.done()) {
      if (this.take('(')) depth++;
      else if (this.take(')')) {
        if (--depth === 0) return new Cursor(this.tokens.slice(start, this.index - 1), this.source, this.field);
      } else this.index++;
    }
    return this.fail('Parentesi SQL non chiusa.');
  }

  names() {
    this.need('(');
    const names: string[] = [];
    do names.push(this.name().value); while (this.take(','));
    this.need(')');
    return names;
  }
}

/** Funzioni speciali di SQLite che dipendono da argomenti o dal contesto. */
function checkCalls(cursor: Cursor, forbidden: ReadonlySet<string>, declarations?: ReadonlySet<Token>) {
  for (const [index, token] of cursor.tokens.entries()) {
    if (declarations?.has(token) || token.kind !== 'word' && token.kind !== 'name' && token.kind !== 'string') continue;
    const name = token.value.toLowerCase();
    const next = cursor.tokens[index + 1];
    if (token.kind === 'word' && CLOCK.test(name)) cursor.fail('Valore temporale implicito non ammesso.', token);
    if (next?.kind !== 'symbol' || next.value !== '(') continue;
    if (forbidden.has(name)) cursor.fail(`Funzione «${name}» non ammessa.`, token);
    if (!TEMPORAL.test(name)) continue;

    const args = new Cursor(cursor.tokens, cursor.source, cursor.field);
    args.index = index + 1;
    const group = args.group();
    let count = 0;
    do {
      const arg = group.token;
      // SQLite legge un BLOB come testo: x'6e6f77' vale 'now'.
      if (arg?.kind === 'blob') group.fail('Nelle funzioni temporali date e modificatori si scrivono come testo o numero, non come BLOB.');
      if (arg?.kind === 'string' && DYNAMIC_TIME.test(arg.value)) {
        group.fail('Valore temporale dipendente dall’orologio o dal fuso orario.');
      }
      group.literal();
      count++;
    } while (group.take(','));
    if (!group.done() || count < (/^(?:strftime|timediff)$/.test(name) ? 2 : 1)) {
      cursor.fail('La funzione temporale richiede argomenti letterali e una data esplicita.', token);
    }
  }
}

function reference(cursor: Cursor, from: string[], declaration: TableDeclaration) {
  const name = cursor.name();
  const to = cursor.at('(') ? cursor.names() : [];
  declaration.foreign.push({ from, table: name.value, to, offset: name.start });
  const events = new Set<string>();
  while (cursor.take('ON')) {
    const event = cursor.token?.value.toUpperCase();
    if (!(cursor.take('UPDATE') || cursor.take('DELETE')) || events.has(event!)) cursor.fail('Atteso ON UPDATE o ON DELETE, una volta per evento.');
    events.add(event!);
    if (cursor.take('SET')) {
      if (!cursor.take('NULL')) cursor.need('DEFAULT');
    } else if (cursor.take('NO')) cursor.need('ACTION');
    else if (!cursor.take('CASCADE')) cursor.need('RESTRICT');
  }
  if (cursor.at('NOT') && cursor.tokens[cursor.index + 1]?.value.toUpperCase() === 'DEFERRABLE') cursor.need('NOT');
  if (cursor.take('DEFERRABLE') && cursor.take('INITIALLY') && !cursor.take('DEFERRED')) cursor.need('IMMEDIATE');
}

function constraint(cursor: Cursor, declaration: TableDeclaration, forbidden: ReadonlySet<string>, column?: string) {
  if (cursor.take('PRIMARY')) {
    cursor.need('KEY');
    declaration.primary = column ? [column] : cursor.names();
    if (column && !cursor.take('ASC')) cursor.take('DESC');
  } else if (cursor.take('UNIQUE')) {
    declaration.unique.push(column ? [column] : cursor.names());
  } else if (cursor.take('CHECK')) {
    const expr = cursor.group();
    checkCalls(expr, forbidden);
    if (expr.tokens.some(token => token.kind === 'word' && /^(?:SELECT|WITH)$/i.test(token.value))) {
      expr.fail('CHECK ammette espressioni sulle colonne locali.');
    }
  } else if (!column) {
    cursor.need('FOREIGN');
    cursor.need('KEY');
    const from = cursor.names();
    cursor.need('REFERENCES');
    reference(cursor, from, declaration);
  } else if (cursor.take('NOT')) cursor.need('NULL');
  else if (cursor.take('DEFAULT')) {
    if (cursor.take('(')) {
      cursor.literal();
      cursor.need(')');
    } else cursor.literal();
  } else {
    cursor.need('REFERENCES');
    reference(cursor, [column], declaration);
  }
}

/** Verifica ogni dichiarazione prima di consegnarla a SQLite. */
export function schemaDeclarations(source: string, forbidden: ReadonlySet<string>): Map<string, TableDeclaration> {
  const statements = instructions(source, 'schema');
  const tables = new Map<string, TableDeclaration>();
  if (statements.length === 0 || statements.length > MAX_TABLES) sqlError('schema', source, 0, `Servono da 1 a ${MAX_TABLES} tabelle.`);
  for (const instruction of statements) {
    const cursor = new Cursor(instruction.tokens, source, 'schema');
    cursor.need('CREATE');
    cursor.need('TABLE');
    const name = cursor.name().value;
    if (tables.has(name.toLowerCase())) cursor.fail(`Tabella «${name}» dichiarata più volte.`);
    cursor.need('(');
    const declaration: TableDeclaration = { name, columns: [], instruction, primary: [], unique: [], foreign: [] };
    const { columns } = declaration;
    const seen = new Set<string>();
    do {
      const named = cursor.take('CONSTRAINT');
      if (named) cursor.name();
      if (named || cursor.at('PRIMARY') || cursor.at('UNIQUE') || cursor.at('CHECK') || cursor.at('FOREIGN')) {
        constraint(cursor, declaration, forbidden);
        continue;
      }
      const column = cursor.name();
      const typeStart = cursor.index;
      while (isName(cursor.token) && !COLUMN_CONSTRAINT.test(cursor.token.value)) cursor.index++;
      if (cursor.index === typeStart) cursor.fail('Serve un tipo dichiarato.');
      if (cursor.take('(')) {
        for (let count = 0; ; count++) {
          if (!cursor.take('+')) cursor.take('-');
          if (cursor.token?.kind !== 'number') cursor.fail('Attesa una dimensione numerica del tipo.');
          cursor.index++;
          if (count > 0 || !cursor.take(',')) break;
        }
        cursor.need(')');
      }
      const type = cursor.tokens.slice(typeStart, cursor.index).map(token => token.value).join(' ');
      if (seen.has(column.value.toLowerCase())) cursor.fail(`Colonna «${column.value}» dichiarata più volte.`, column);
      columns.push({ name: column.value, type });
      seen.add(column.value.toLowerCase());
      if (columns.length > MAX_COLUMNS) cursor.fail(`La tabella «${name}» supera ${MAX_COLUMNS} colonne.`, column);
      while (!cursor.at(',') && !cursor.at(')') && !cursor.done()) {
        if (cursor.take('CONSTRAINT')) cursor.name();
        constraint(cursor, declaration, forbidden, column.value);
      }
    } while (cursor.take(','));
    cursor.need(')');
    if (!cursor.done() || columns.length === 0) cursor.fail('Serve una dichiarazione completa di una tabella ordinaria.');
    tables.set(name.toLowerCase(), declaration);
  }
  return tables;
}

/** Ammette esclusivamente INSERT con tuple di letterali e conta le righe prima di eseguirle. */
export function dataInserts(source: string, tables: ReadonlyMap<string, TableDeclaration>) {
  let rows = 0;
  const statements = instructions(source, 'dati').map(statement => {
    const cursor = new Cursor(statement.tokens, source, 'dati');
    cursor.need('INSERT');
    cursor.need('INTO');
    const name = cursor.name().value;
    if (!tables.has(name.toLowerCase())) cursor.fail(`Tabella «${name}» non dichiarata.`);
    if (cursor.at('(')) cursor.names();
    cursor.need('VALUES');
    do {
      cursor.need('(');
      do cursor.literal(); while (cursor.take(','));
      cursor.need(')');
      if (++rows > MAX_ROWS) cursor.fail(`Gli INSERT superano ${MAX_ROWS} righe.`);
    } while (cursor.take(','));
    if (!cursor.done()) cursor.fail('Dopo VALUES sono ammesse soltanto tuple di letterali.');
    return { ...statement, table: name };
  });
  return { statements, rows };
}

function readSelect(
  cursor: Cursor, tables: ReadonlySet<string>, inherited: ReadonlySet<string>, declarations: Set<Token>,
) {
  const ctes = new Set(inherited);
  if (cursor.take('WITH')) {
    cursor.take('RECURSIVE');
    const bodies: Cursor[] = [];
    do {
      const name = cursor.name();
      declarations.add(name);
      ctes.add(name.value.toLowerCase());
      if (cursor.at('(')) cursor.names();
      cursor.need('AS');
      if (cursor.take('NOT')) cursor.need('MATERIALIZED');
      else cursor.take('MATERIALIZED');
      bodies.push(cursor.group());
    } while (cursor.take(','));
    for (const body of bodies) readSelect(body, tables, ctes, declarations);
  }
  cursor.need('SELECT');
  readExpression(cursor, tables, ctes, declarations);
}

function readExpression(
  cursor: Cursor, tables: ReadonlySet<string>, ctes: ReadonlySet<string>, declarations: Set<Token>, from = false,
) {
  let distinct = false;

  function source(grouped: boolean) {
    if (grouped && cursor.at('(')) {
      const group = cursor.group();
      if (group.at('SELECT') || group.at('WITH')) readSelect(group, tables, ctes, declarations);
      else readExpression(group, tables, ctes, declarations, true);
      return;
    }
    const token = cursor.name();
    let name = token.value.toLowerCase();
    const qualified = cursor.take('.');
    if (qualified) {
      if (name !== 'main') cursor.fail('È ammesso soltanto il database principale.', token);
      name = cursor.name().value.toLowerCase();
    }
    if ((!tables.has(name) && (qualified || !ctes.has(name))) || cursor.at('(')) {
      cursor.fail(`Sorgente «${name}» non ammessa. Usa una tabella dichiarata, una CTE o una sottoquery.`, token);
    }
  }

  if (from) source(true);
  while (!cursor.done()) {
    if ((!distinct && cursor.take('FROM')) || cursor.take('JOIN') || from && cursor.take(',')) {
      source(true);
      from = true;
    } else if (cursor.take('IN')) {
      if (!cursor.at('(')) source(false);
    } else if (cursor.at('(')) {
      const group = cursor.group();
      if (group.at('SELECT') || group.at('WITH')) readSelect(group, tables, ctes, declarations);
      else readExpression(group, tables, ctes, declarations);
    } else {
      if (/^(?:WHERE|GROUP|HAVING|WINDOW|ORDER|LIMIT|UNION|EXCEPT|INTERSECT)$/i.test(cursor.token.value) &&
        cursor.token.kind === 'word') from = false;
      distinct = cursor.at('DISTINCT');
      cursor.index++;
      continue;
    }
    distinct = false;
  }
}

/** Controlla l’intera istruzione di lettura, con la posizione e senza separatori finali. */
export function expectedSelect(source: string, field: string, tables: ReadonlySet<string>, forbidden: ReadonlySet<string>): Instruction {
  const statements = instructions(source, field);
  if (statements.length !== 1) sqlError(field, source, statements[1]?.start ?? 0, 'Serve una sola SELECT.');
  const statement = statements[0];
  const cursor = new Cursor(statement.tokens, source, field);
  const declarations = new Set<Token>();
  readSelect(cursor, tables, new Set(), declarations);
  checkCalls(cursor, forbidden, declarations);
  return statement;
}
