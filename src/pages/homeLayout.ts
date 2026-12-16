/**
 * Disposizione delle locandine sulla pagina iniziale (docs/design/neutra.md,
 * sezioni «Composizione» e «Movimento»), senza React.
 */

import { WORLD_LEVELS, type ThemeStats, type WorldLevel } from '../themes/contract.ts';

/** Locandina chiusa, in px. */
export const POSTER_WIDTH = 230;
export const POSTER_HEIGHT = 345;

/** Posizione di una locandina sul tavolo: angolo in alto a sinistra, inclinazione in gradi, scala. */
export interface Placement {
  x: number;
  y: number;
  rotate: number;
  scale: number;
}

/** Mondo in arrivo: una locandina «In arrivo» finché il tema non esiste (docs/mondi.md). */
export interface UpcomingWorld {
  /** L’id che avrà la cartella `themes/<id>/`: quando esiste, la locandina sparisce. */
  id: string;
  title: string;
  level: 'facile' | 'intermedio' | 'complesso';
}

/** I mondi del piano `mondi-v1`, nell’ordine di costruzione. */
export const UPCOMING_WORLDS: UpcomingWorld[] = [
  { id: 'stranger-things', title: 'Stranger Things', level: 'facile' },
  { id: 'dragon-ball', title: 'Dragon Ball', level: 'facile' },
  { id: 'sherlock-holmes', title: 'Sherlock Holmes', level: 'facile' },
  { id: 'one-piece', title: 'One Piece', level: 'intermedio' },
  { id: 'lego', title: 'Lego', level: 'intermedio' },
  { id: 'pokemon', title: 'Pokémon', level: 'intermedio' },
  { id: 'magic', title: 'Magic: The Gathering', level: 'complesso' },
  { id: 'clash-royale', title: 'Clash Royale', level: 'complesso' },
];

const between = (random: () => number, min: number, max: number) => min + random() * (max - min);

/** Mescola una copia dell’elenco (Fisher–Yates). */
function shuffle<T>(items: T[], random: () => number): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/**
 * Ordine del mazzo, dalla cima: prima i mondi veri e poi quelli «In arrivo»; dentro ogni gruppo
 * i facili, gli intermedi e i complessi; a parità di livello l’ordine è casuale.
 * Restituisce gli indici di `entries`. Il mucchio sul tavolo è lo stesso ordine al contrario:
 * i complessi cadono per primi e restano sotto, i facili restano sopra.
 */
export function orderByLevel(
  entries: { level: WorldLevel; soon: boolean }[],
  random: () => number = Math.random,
): number[] {
  const keyOf = (entry: { level: WorldLevel; soon: boolean }) => (entry.soon ? WORLD_LEVELS.length : 0) + WORLD_LEVELS.indexOf(entry.level);
  const groups = new Map<number, number[]>();
  entries.forEach((entry, index) => {
    const key = keyOf(entry);
    groups.set(key, [...(groups.get(key) ?? []), index]);
  });
  return [...groups.keys()].sort((a, b) => a - b).flatMap((key) => shuffle(groups.get(key) ?? [], random));
}

/** Zona del tavolo in cui può stare l’angolo in alto a sinistra di una locandina, in px. */
export interface TableArea {
  width: number;
  /** Il più alto e il più basso fra i bordi superiori possibili. */
  top: number;
  bottom: number;
}

/**
 * Lancia `count` locandine su tutto il tavolo sotto il titolo: una griglia di
 * celle uguali (una, due o tre righe, secondo l’altezza disponibile), assegnate
 * a caso, con uno scarto orizzontale fino a ±70 px, un punto a caso nell’altezza
 * della cella e un’inclinazione fra −15° e +15°. Le locandine restano nell’area.
 */
export function scatter(count: number, area: TableArea, random: () => number = Math.random): Placement[] {
  const { width, top } = area;
  const bottom = Math.max(top, area.bottom);
  const rows = clamp(Math.floor((bottom - top) / (POSTER_HEIGHT * 0.6)) + 1, 1, 3);
  const columns = Math.ceil(count / rows);
  const cellWidth = width / columns;
  const cellHeight = (bottom - top) / rows;
  const cells = shuffle(
    Array.from({ length: rows * columns }, (_, i) => i),
    random,
  ).slice(0, count);
  return cells.map((cell) => {
    const row = Math.floor(cell / columns);
    const column = cell % columns;
    const shift = Math.min(70, cellWidth * 0.3);
    const centre = cellWidth * (column + 0.5) + between(random, -shift, shift);
    return {
      x: clamp(centre - POSTER_WIDTH / 2, 0, Math.max(0, width - POSTER_WIDTH)),
      y: top + cellHeight * row + between(random, 0, cellHeight),
      rotate: between(random, -15, 15),
      scale: 1,
    };
  });
}

/**
 * Punti di partenza del lancio: tutte le locandine partono insieme da sotto il
 * bordo inferiore del tavolo, vicino al centro, ciascuna con una rotazione
 * diversa da quella d’arrivo, così in volo girano su sé stesse.
 */
export function throwStarts(
  targets: Placement[],
  width: number,
  height: number,
  random: () => number = Math.random,
): Placement[] {
  return targets.map((target) => ({
    x: width / 2 - POSTER_WIDTH / 2 + between(random, -90, 90),
    y: height + 40 + between(random, 0, 140),
    rotate: target.rotate + (random() < 0.5 ? -1 : 1) * between(random, 25, 70),
    scale: target.scale,
  }));
}

/** Durate del volo, in secondi: diverse per ogni locandina, perché non arrivino tutte nello stesso istante. */
export function flightDurations(count: number, random: () => number = Math.random): number[] {
  return Array.from({ length: count }, () => between(random, 0.7, 1.05));
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

/**
 * Il mazzo a 375 px: la locandina in cima dritta e centrata, le altre dietro,
 * scalate del 3 % ciascuna, spostate e inclinate di pochi gradi.
 * `depth` è la distanza dalla cima (0 = in cima).
 */
export function deckPlacement(depth: number, width: number): Placement {
  const side = depth % 2 === 1 ? 1 : -1;
  return {
    x: (width - POSTER_WIDTH) / 2 + side * depth * 9,
    y: 12 + depth * 5,
    rotate: side * depth * 2.5,
    scale: 1 - 0.03 * depth,
  };
}

export function transformOf({ x, y, rotate, scale }: Placement): string {
  return `translate(${x}px, ${y}px) rotate(${rotate}deg) scale(${scale})`;
}

/** Crediti da cartellone: «con pianeti personaggi … e battaglie, in 105 esercizi». */
export function credits(stats: ThemeStats): string {
  const names = stats.tables.map((t) => t.name);
  const list = names.length > 1 ? `${names.slice(0, -1).join(' ')} e ${names[names.length - 1]}` : (names[0] ?? '');
  const exercises = `${stats.exercises} ${stats.exercises === 1 ? 'esercizio' : 'esercizi'}`;
  return list ? `con ${list}, in ${exercises}` : `in ${exercises}`;
}
