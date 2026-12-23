import type { ThemeManifest } from '../../src/themes/contract.ts';

const manifest: ThemeManifest = {
  id: 'pokemon',
  title: 'Pokémon',
  level: 'intermedio',
  description: 'Specie, tipi, mosse ed evoluzioni delle prime due generazioni, da Kanto a Johto.',
  motto: 'Con SELECT * li prendi tutti. Il difficile è scegliere.',
  icons: {
    solved: 'medal',
    empty: 'binoculars',
    session: 'footprints',
    reset: 'egg',
  },
  schemes: {
    chiaro: { emblem: 'tall-grass' },
    scuro: { emblem: 'handheld-console' },
  },
};

export default manifest;
