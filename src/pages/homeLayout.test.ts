import { describe, expect, it } from 'vitest';
import type { ThemeStats } from '../themes/contract.ts';
import { credits, deckPlacement, orderByLevel, POSTER_WIDTH, scatter } from './homeLayout.ts';

const stats = (names: string[], exercises: number): ThemeStats => ({
  tables: names.map((name) => ({ name, rows: 1 })),
  exercises,
  byDifficulty: { facile: 0, medio: 0, difficile: 0 },
  byChapter: { 'una-tabella': 0, join: 0, aggregazioni: 0, 'sottoquery-viste': 0 },
});

describe('scatter', () => {
  it('distribuisce le locandine su tutta l’area, dentro il tavolo, nei limiti della specifica', () => {
    const area = { width: 1280, top: 200, bottom: 560 };
    for (const seed of [0, 0.25, 0.5, 0.99]) {
      let n = seed;
      const random = () => (n = (n * 9301 + 0.49297) % 1);
      const placements = scatter(10, area, random);
      expect(placements).toHaveLength(10);
      const columns = new Set(placements.map((p) => Math.floor((p.x + POSTER_WIDTH / 2) / 256)));
      expect(columns.size).toBeGreaterThanOrEqual(4);
      expect(placements.some((p) => p.y < 380)).toBe(true);
      expect(placements.some((p) => p.y > 380)).toBe(true);
      for (const p of placements) {
        expect(p.x).toBeGreaterThanOrEqual(0);
        expect(p.x).toBeLessThanOrEqual(1280 - POSTER_WIDTH);
        expect(p.y).toBeGreaterThanOrEqual(area.top);
        expect(p.y).toBeLessThanOrEqual(area.bottom);
        expect(Math.abs(p.rotate)).toBeLessThanOrEqual(15);
      }
    }
  });

  it('con poco spazio in altezza usa una riga sola, dal bordo superiore dell’area', () => {
    const placements = scatter(4, { width: 1280, top: 300, bottom: 250 });
    for (const p of placements) expect(p.y).toBe(300);
  });
});

describe('deckPlacement', () => {
  it('lascia dritta e centrata la locandina in cima e scala del 3 % le altre', () => {
    expect(deckPlacement(0, 375)).toEqual({ x: (375 - POSTER_WIDTH) / 2, y: 12, rotate: -0, scale: 1 });
    expect(deckPlacement(2, 375).scale).toBeCloseTo(0.94);
  });
});

describe('credits', () => {
  it('elenca le tabelle con «e» prima dell’ultima e conta gli esercizi', () => {
    expect(credits(stats(['pianeti', 'specie', 'battaglie'], 105))).toBe('con pianeti specie e battaglie, in 105 esercizi');
    expect(credits(stats(['libri'], 1))).toBe('con libri, in 1 esercizio');
  });
});

describe('orderByLevel', () => {
  const entries = [
    { level: 'complesso', soon: false },
    { level: 'facile', soon: true },
    { level: 'intermedio', soon: false },
    { level: 'facile', soon: false },
    { level: 'facile', soon: false },
    { level: 'complesso', soon: true },
  ] as const;

  it('mette i facili per primi, i complessi dopo e le locandine «In arrivo» in fondo', () => {
    for (const seed of [0.1, 0.5, 0.9]) {
      let n = seed;
      const order = orderByLevel([...entries], () => (n = (n * 9301 + 0.49297) % 1));
      expect(order).toHaveLength(entries.length);
      expect(order.slice(0, 2).sort()).toEqual([3, 4]);
      expect(order.slice(2)).toEqual([2, 0, 1, 5]);
    }
  });

  it('dentro un livello segue il mescolamento casuale', () => {
    const same = [{ level: 'facile', soon: false }, { level: 'facile', soon: false }, { level: 'facile', soon: false }] as const;
    expect(orderByLevel([...same], () => 0)).not.toEqual(orderByLevel([...same], () => 0.99));
  });
});
