/** Segmenti grezzi della rotta di avvio e selezione degli esercizi del mondo del docente. */
import { cleanTitle } from '../../consegna/consegna.ts';
import type { Exercise } from '../../themes/contract.ts';
import { decodeVerifica, encodeVerifica, enough, splitVerificaLink, type Verifica } from '../link.ts';
import { WORLD_MAX_HASH, WorldError, selectableKeyword } from './format.ts';
import { checkWorldSegment } from './gzip.ts';

export const WORLD_EXAM_PAGE = 'verifica-docente';
const WORLD_EXAM_HASH = `#/${WORLD_EXAM_PAGE}`;
const PREFIX = `${WORLD_EXAM_HASH}/1/`;

/** Riconosce il segmento riservato senza suddividere o decodificare l’hash. */
export function isWorldExamHash(hash: string): boolean {
  return hash === WORLD_EXAM_HASH || hash.startsWith(`${WORLD_EXAM_HASH}/`);
}

export interface WorldExamCode {
  codice: string;
  chiave: string | null;
  titolo: string;
  config: Verifica;
}

function readCode(rawCode: string, rawTitle?: string): WorldExamCode {
  if (rawCode.length > 1844) throw new WorldError('Codice prova', 'Il segmento supera il limite di 1844 caratteri.');
  if (rawTitle !== undefined && rawTitle.length > 720) {
    throw new WorldError('Titolo prova', 'Il segmento supera il limite di 720 caratteri.');
  }
  let code: string;
  try {
    code = decodeURIComponent(rawCode);
  } catch {
    throw new WorldError('Codice prova', 'Codifica illeggibile.');
  }
  // Limita il codice decodificato prima dello split, anche se il segmento ha pochi escape.
  const parts = code.length <= 644 ? splitVerificaLink(code) : undefined;
  const config = parts && decodeVerifica(parts.codice);
  if (!parts || !config) throw new WorldError('Codice prova', 'Codice o chiave della prova illeggibili.');
  let titolo: string;
  try {
    titolo = cleanTitle(rawTitle === undefined ? undefined : decodeURIComponent(rawTitle)) ?? '';
  } catch {
    throw new WorldError('Titolo prova', 'Codifica illeggibile.');
  }
  return { ...parts, codice: encodeVerifica(config), config, titolo };
}

/** Legge l’hash grezzo. Il chiamante verifica prima che l’ambiente sia Safe Exam Browser. */
export function splitWorldHash(hash: string): WorldExamCode & { segment: string } {
  if (hash.length > WORLD_MAX_HASH) {
    throw new WorldError('Link', `Lunghezza massima ${WORLD_MAX_HASH} caratteri. Rilevati ${hash.length}.`);
  }
  if (!hash.startsWith(PREFIX)) throw new WorldError('Link', 'Indirizzo o versione della rotta non ammessi.');
  const parts = hash.slice(PREFIX.length).split('/');
  if ((parts.length !== 2 && parts.length !== 3) || parts.some(part => part === '')) {
    throw new WorldError('Link', 'L’indirizzo deve contenere mondo, codice e un eventuale titolo.');
  }
  const [segment, code, title] = parts;
  checkWorldSegment(segment);
  return { ...readCode(code, title), segment };
}

/** Verifica che il catalogo contenga tutti gli esercizi o i tag e le quantità richiesti. */
export function checkWorldExam(config: Verifica, exercises: readonly Exercise[]): void {
  if (config.mode === 'f') {
    const ids = new Set(exercises.map(exercise => exercise.id));
    if (config.ids.some(id => !ids.has(id))) {
      throw new WorldError('Codice prova', 'La prova richiede un esercizio assente dal mondo.');
    }
    return;
  }
  if (config.scope.type === 'parola-chiave') {
    const available = new Set(exercises.flatMap(exercise => exercise.keywords).filter(selectableKeyword));
    if (config.scope.keywords.some(tag => !available.has(tag))) {
      throw new WorldError('Codice prova', 'La prova richiede una parola chiave assente o non selezionabile.');
    }
  }
  if (!enough(exercises, config)) throw new WorldError('Codice prova', 'Il mondo non offre abbastanza esercizi per l’estrazione.');
}

/** Codifica codice, chiave e titolo dopo aver verificato la selezione rispetto al mondo. */
export function worldExamSuffix(
  config: Verifica, exercises: readonly Exercise[], title?: string, key?: string,
): string {
  const encoded = encodeURIComponent(encodeVerifica(config) + (key === undefined ? '' : `~${key}`));
  const clean = cleanTitle(title);
  const titleSegment = clean === undefined ? undefined : encodeURIComponent(clean);
  const exam = readCode(encoded, titleSegment);
  checkWorldExam(exam.config, exercises);
  return titleSegment === undefined ? encoded : `${encoded}/${titleSegment}`;
}

/** Compone l’hash di avvio dai segmenti prodotti dal modulo del mondo. */
export function formatWorldHash(segment: string, suffix: string): string {
  const hash = PREFIX + segment + '/' + suffix;
  if (hash.length > WORLD_MAX_HASH) {
    throw new WorldError('Link', `Lunghezza massima ${WORLD_MAX_HASH} caratteri. Rilevati ${hash.length}.`);
  }
  return hash;
}
