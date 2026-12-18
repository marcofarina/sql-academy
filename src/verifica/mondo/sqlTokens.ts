/** Token SQLite del sottoinsieme dei mondi del docente, con posizioni nel testo originale. */
import { WorldError } from './format.ts';

type Kind = 'word' | 'name' | 'string' | 'blob' | 'number' | 'symbol';

export interface Token {
  kind: Kind;
  value: string;
  start: number;
  end: number;
}

export interface Instruction {
  tokens: Token[];
  sql: string;
  start: number;
}

/** Posizione nel testo originale, inclusi i commenti. */
export function sqlPosition(sql: string, offset: number): string {
  const lines = sql.slice(0, offset).split(/\r\n|\n|\r/);
  return `riga ${lines.length}, colonna ${lines.at(-1)!.length + 1}`;
}

/** Errore localizzato nel campo SQL importato. */
export function sqlError(field: string, sql: string, offset: number, detail: string): never {
  throw new WorldError(field, `${sqlPosition(sql, offset)} — ${detail}`);
}

/** Riconosce separatori soltanto fuori da stringhe, commenti e identificatori. */
export function instructions(source: string, field: string): Instruction[] {
  const skip = /(?:[ \t\r\n\f\ufeff]+|--[^\n]*|\/\*[\s\S]*?\*\/)/y;
  const patterns: [Kind, RegExp][] = [
    ['blob', /[xX]'(?:[a-fA-F0-9]{2})*'/y],
    ['string', /'(?:[^']|'')*'/y],
    ['name', /"(?:[^"]|"")*"|`(?:[^`]|\x60\x60)*`|\[[^\]]*\]/y],
    ['word', /[a-zA-Z_\u0080-\uFFFF][a-zA-Z_0-9$\u0080-\uFFFF]*/y],
    ['number', /(?:0[xX][\da-fA-F](?:_?[\da-fA-F])*|(?:\d(?:_?\d)*(?:\.(?:\d(?:_?\d)*)?)?|\.\d(?:_?\d)*)(?:[eE][+-]?\d(?:_?\d)*)?)/y],
    ['symbol', /[().,;*+\-/%=<>!~&|]/y],
  ];
  const result: Instruction[] = [];
  let tokens: Token[] = [];
  let depth = 0;
  let offset = 0;
  function flush() {
    const start = tokens[0]?.start;
    if (start !== undefined) result.push({ tokens, start, sql: source.slice(start, tokens.at(-1)!.end) });
    tokens = [];
  }

  while (offset < source.length) {
    skip.lastIndex = offset;
    if (skip.test(source)) {
      offset = skip.lastIndex;
      continue;
    }
    if (source.startsWith('/*', offset)) sqlError(field, source, offset, 'Commento SQL non chiuso.');
    let token: Token | undefined;
    for (const [kind, pattern] of patterns) {
      pattern.lastIndex = offset;
      const match = pattern.exec(source)?.[0];
      if (match !== undefined) {
        const value = kind === 'name' || kind === 'string'
          ? match.slice(1, -1).replace(/(["'`])\1/g, (pair, quote: string) => quote === match[0] ? quote : pair)
          : match;
        token = { kind, value, start: offset, end: pattern.lastIndex };
        break;
      }
    }
    if (!token) sqlError(field, source, offset, 'Token SQL non ammesso.');
    offset = token.end;
    if (token.kind === 'symbol') {
      if (token.value === '(' && ++depth > 32) sqlError(field, source, token.start, 'Profondità SQL superiore a 32.');
      if (token.value === ')' && --depth < 0) sqlError(field, source, token.start, 'Parentesi chiusa senza apertura.');
      if (token.value === ';') {
        if (depth !== 0) sqlError(field, source, token.start, 'Separatore di istruzioni dentro una parentesi.');
        flush();
        continue;
      }
    }
    tokens.push(token);
  }
  if (depth !== 0) sqlError(field, source, offset, 'Parentesi SQL non chiusa.');
  flush();
  return result;
}

/** Identificatore v1 per oggetti dichiarati e riferimenti. */
export function isName(token: Token | undefined): token is Token {
  return !!token && (token.kind === 'name' || token.kind === 'word') &&
    /^[A-Za-z_][A-Za-z0-9_]{0,62}$/.test(token.value) && !/^sqlite/i.test(token.value);
}
