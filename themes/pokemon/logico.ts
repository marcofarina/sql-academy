import type { LogicalLayout } from '../../src/themes/contract.ts';

// Modello logico del database di Pokémon: tre colonne e due righe. Le due
// tabelle molti a molti, specie_tipi e apprendimento, stanno fra le tabelle
// che collegano.

const layout: LogicalLayout = {
  tabelle: {
    specie: { col: 0, riga: 0 },
    specie_tipi: { col: 1, riga: 0 },
    tipi: { col: 2, riga: 0 },
    generazioni: { col: 0, riga: 1 },
    apprendimento: { col: 1, riga: 1 },
    mosse: { col: 2, riga: 1 },
  },
};

export default layout;
