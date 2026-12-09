import type { ThemeManifest } from '../../src/themes/contract.ts';

const manifest: ThemeManifest = {
  id: 'dragon-ball',
  title: 'Dragon Ball',
  level: 'facile',
  description: 'Saghe, combattenti e trasformazioni dell’anime tratto dal manga di Akira Toriyama.',
  motto: 'Oltre il Super Saiyan c’è sempre un altro JOIN.',
  icons: {
    solved: 'palm-island',
    empty: 'radar',
    session: 'fighting-stick',
    reset: 'capsule',
    sections: { sandbox: 'kame-badge' },
  },
  schemes: {
    chiaro: { emblem: 'flying-cloud' },
    scuro: { emblem: 'star-orb' },
  },
};

export default manifest;
