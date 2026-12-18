/** Messaggi del worker che legge e comprime i mondi del docente. */
import type { ParsedWorld } from './format.ts';

export type WorldRequest =
  | { type: 'file'; file: Blob }
  | { type: 'decode'; segment: string }
  | { type: 'encode'; world: ParsedWorld };

export type WorldResponse =
  | { type: 'world'; world: ParsedWorld }
  | { type: 'segment'; segment: string }
  | { type: 'error'; field: string; detail: string };
