/** Controlli sull’esclusione dei contenuti riservati dalla cache di installazione. */
import type { Rolldown } from 'vite';
import { expect, test } from 'vitest';
import { reservedBundleFiles } from '../../scripts/offlinePlugin.ts';

function chunk(fileName: string, moduleIds: string[], imports: string[] = [], isEntry = false): Rolldown.OutputChunk {
  return { type: 'chunk', fileName, moduleIds, imports, isEntry } as Rolldown.OutputChunk;
}

test('esclude i contenuti riservati e conserva il manifest nell’indice del portale', () => {
  const bundle = {
    'index.js': chunk('index.js', ['/repo/themes/riservato/theme.ts'], [], true),
    'traccia-A.js': chunk('traccia-A.js', ['/repo/themes/riservato/traccia.md?raw']),
    'traccia-B.js': chunk('traccia-B.js', ['/repo/themes/ordinario/traccia.md?raw']),
  };
  expect(reservedBundleFiles(bundle, ['riservato'])).toEqual(new Set(['traccia-A.js']));
});

test('rifiuta un riferimento statico ai contenuti di un mondo riservato', () => {
  const bundle = {
    'index.js': chunk('index.js', ['/repo/src/main.tsx'], ['dati.js'], true),
    'dati.js': chunk('dati.js', ['/repo/themes/riservato/dati.sql?raw']),
  };
  expect(() => reservedBundleFiles(bundle, ['riservato'])).toThrow('Import statico');
});
