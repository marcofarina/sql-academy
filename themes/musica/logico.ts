import type { LogicalLayout } from '../../src/themes/contract.ts';

const layout: LogicalLayout = {
  tabelle: {
    artisti: { col: 0, riga: 0 },
    album: { col: 1, riga: 0 },
    brani: { col: 2, riga: 0 },
    ascolti: { col: 2, riga: 1 },
    brani_playlist: { col: 3, riga: 0 },
    playlist: { col: 3, riga: 1 },
    utenti: { col: 3, riga: 2 },
  },
};

export default layout;
