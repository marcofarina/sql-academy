import type { ThemeManifest } from '../../src/themes/contract.ts';

const manifest: ThemeManifest = {
  id: 'pokemon',
  title: 'Pokémon',
  level: 'intermedio',
  draft: true, // Mondo in costruzione: toglilo nella fase D, quando il mondo esce dalla bozza.
  description: 'Specie, tipi, mosse ed evoluzioni delle prime due generazioni, da Kanto a Johto.',
  motto: 'Con SELECT * li prendi tutti. Il difficile è scegliere.',
};

export default manifest;
